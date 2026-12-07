
import type { Request, Response } from "express";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

// ==========================================
// GENERATE JWT TOKEN
// ==========================================

const generateToken = (userId: string): string => {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("JWT_SECRET is missing");
  }

  return jwt.sign(
    { userId },
    secret,
    {
      expiresIn: "7d",
      algorithm: "HS256"
    }
  );
};

// ==========================================
// REGISTER USER
// ==========================================

export const registerUser = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const body = req.body ?? {};

    const cleanName = String(body.name ?? "").trim();
    const cleanPhone = String(body.phone ?? "").trim();
    const cleanEmail = String(body.email ?? "")
      .trim()
      .toLowerCase();
    const cleanPassword = String(body.password ?? "");

    // Required fields
    if (!cleanName || !cleanPhone || !cleanPassword) {
      res.status(400).json({
        success: false,
        message: "Name, phone and password are required"
      });
      return;
    }

    // Name validation
    if (cleanName.length < 2 || cleanName.length > 100) {
      res.status(400).json({
        success: false,
        message: "Name must be between 2 and 100 characters"
      });
      return;
    }

    // Phone validation
    if (!/^\+?[0-9]{10,15}$/.test(cleanPhone)) {
      res.status(400).json({
        success: false,
        message: "Please enter a valid phone number"
      });
      return;
    }

    // Email validation
    if (
      cleanEmail &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)
    ) {
      res.status(400).json({
        success: false,
        message: "Please enter a valid email address"
      });
      return;
    }

    // Password validation
    if (cleanPassword.length < 8 || cleanPassword.length > 128) {
      res.status(400).json({
        success: false,
        message: "Password must be between 8 and 128 characters"
      });
      return;
    }

    // Check existing user
    const conditions: Array<{
      phone?: string;
      email?: string;
    }> = [{ phone: cleanPhone }];

    if (cleanEmail) {
      conditions.push({ email: cleanEmail });
    }

    const existingUser = await User.findOne({
      $or: conditions
    });

    if (existingUser) {
      res.status(409).json({
        success: false,
        message: "Phone number or email already registered"
      });
      return;
    }

    // Create user
    // Role is intentionally not accepted from request body.
    // User model should assign the default role: customer.

    const user = await User.create({
      name: cleanName,
      phone: cleanPhone,
      ...(cleanEmail ? { email: cleanEmail } : {}),
      password: cleanPassword
    });

    const token = generateToken(user._id.toString());

    res.status(201).json({
      success: true,
      message: "Registration successful",
      token,
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role
      }
    });

  } catch (error) {
    console.error("Registration error:", error);

    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      res.status(409).json({
        success: false,
        message: "Phone number or email already registered"
      });
      return;
    }

    res.status(500).json({
      success: false,
      message: "Registration failed"
    });
  }
};

// ==========================================
// LOGIN USER
// ==========================================

export const loginUser = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const body = req.body ?? {};

    const cleanPhone = String(body.phone ?? "").trim();
    const cleanPassword = String(body.password ?? "");

    if (!cleanPhone || !cleanPassword) {
      res.status(400).json({
        success: false,
        message: "Phone and password are required"
      });
      return;
    }

    // Find user
    const user = await User.findOne({
      phone: cleanPhone
    }).select("+password");

    if (!user || !user.isActive) {
      res.status(401).json({
        success: false,
        message: "Invalid phone or password"
      });
      return;
    }

    // Compare password using User model method
    const isMatch = await user.comparePassword(cleanPassword);

    if (!isMatch) {
      res.status(401).json({
        success: false,
        message: "Invalid phone or password"
      });
      return;
    }

    // Generate JWT
    const token = generateToken(user._id.toString());

    res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role
      }
    });

  } catch (error) {
    console.error("Login error:", error);

    res.status(500).json({
      success: false,
      message: "Login failed"
    });
  }
};

