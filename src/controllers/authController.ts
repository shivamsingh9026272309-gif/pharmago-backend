
import { Request, Response } from "express";
import User from "../models/User.js";
import jwt from "jsonwebtoken";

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
    { expiresIn: "7d" }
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
    const { name, email, phone, password } = req.body ?? {};

    const cleanName = String(name || "").trim();
    const cleanPhone = String(phone || "").trim();
    const cleanEmail = String(email || "").trim().toLowerCase();
    const cleanPassword = String(password || "");

    if (!cleanName || !cleanPhone || !cleanPassword) {
      res.status(400).json({
        success: false,
        message: "Name, phone and password are required"
      });
      return;
    }

    if (cleanPassword.length < 8) {
      res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters"
      });
      return;
    }

    const existingUser = await User.findOne({
      $or: [
        { phone: cleanPhone },
        ...(cleanEmail ? [{ email: cleanEmail }] : [])
      ]
    });

    if (existingUser) {
      res.status(409).json({
        success: false,
        message: "Phone number or email already registered"
      });
      return;
    }

    const userData: {
      name: string;
      phone: string;
      password: string;
      email?: string;
    } = {
      name: cleanName,
      phone: cleanPhone,
      password: cleanPassword
    };

    if (cleanEmail) {
      userData.email = cleanEmail;
    }

    const user = await User.create(userData);

    const token = generateToken(user._id.toString());

    res.status(201).json({
      success: true,
      message: "Registration successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role
      }
    });

  } catch (error) {
    console.error("Registration error:", error);

    const mongoError = error as { code?: number };

    if (mongoError.code === 11000) {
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
    const { phone, password } = req.body ?? {};

    const cleanPhone = String(phone || "").trim();
    const cleanPassword = String(password || "");

    if (!cleanPhone || !cleanPassword) {
      res.status(400).json({
        success: false,
        message: "Phone and password are required"
      });
      return;
    }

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

    const isMatch = await user.comparePassword(cleanPassword);

    if (!isMatch) {
      res.status(401).json({
        success: false,
        message: "Invalid phone or password"
      });
      return;
    }

    const token = generateToken(user._id.toString());

    res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: user._id,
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
