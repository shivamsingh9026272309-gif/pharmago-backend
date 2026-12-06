
import { Request, Response } from "express";
import User from "../models/User.js";
import jwt from "jsonwebtoken";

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

// REGISTER
export const registerUser = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { name, email, phone, password } = req.body;

    if (!name || !phone || !password) {
      res.status(400).json({
        success: false,
        message: "Name, phone and password are required"
      });
      return;
    }

    if (String(password).length < 8) {
      res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters"
      });
      return;
    }

    const existingUser = await User.findOne({
      phone: String(phone).trim()
    });

    if (existingUser) {
      res.status(409).json({
        success: false,
        message: "Phone number already registered"
      });
      return;
    }

    const user = await User.create({
      name,
      email,
      phone: String(phone).trim(),
      password
    });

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

    res.status(500).json({
      success: false,
      message: "Registration failed"
    });
  }
};

// LOGIN
export const loginUser = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { phone, password } = req.body;

    if (!phone || !password) {
      res.status(400).json({
        success: false,
        message: "Phone and password are required"
      });
      return;
    }

    const user = await User.findOne({
      phone: String(phone).trim()
    }).select("+password");

    if (!user || !user.isActive) {
      res.status(401).json({
        success: false,
        message: "Invalid phone or password"
      });
      return;
    }

    const isMatch = await user.comparePassword(
      String(password)
    );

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
