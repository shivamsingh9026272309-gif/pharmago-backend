
import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import User from "../models/User.js";

// ==========================================
// AUTHENTICATED USER TYPE
// ==========================================

interface AuthRequest extends Request {
  user?: {
    id: string;
    role: string;
  };
}

interface JwtPayload {
  userId: string;
}

// ==========================================
// VERIFY LOGIN TOKEN
// ==========================================

export const protect = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      res.status(401).json({
        success: false,
        message: "Please login first"
      });
      return;
    }

    const token = authHeader.split(" ")[1];
    const secret = process.env.JWT_SECRET;

    if (!token || !secret) {
      res.status(401).json({
        success: false,
        message: "Invalid authentication"
      });
      return;
    }

    const decoded = jwt.verify(token, secret);

    if (
      typeof decoded === "string" ||
      !decoded.userId ||
      !mongoose.Types.ObjectId.isValid(decoded.userId)
    ) {
      res.status(401).json({
        success: false,
        message: "Invalid authentication token"
      });
      return;
    }

    const payload = decoded as JwtPayload;

    const user = await User.findById(payload.userId);

    if (!user || !user.isActive) {
      res.status(401).json({
        success: false,
        message: "User account not found or inactive"
      });
      return;
    }

    (req as AuthRequest).user = {
      id: user._id.toString(),
      role: user.role
    };

    next();

  } catch (error) {
    res.status(401).json({
      success: false,
      message: "Invalid or expired token"
    });
  }
};

// ==========================================
// ADMIN ACCESS ONLY
// ==========================================

export const adminOnly = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const user = (req as AuthRequest).user;

  if (!user || user.role !== "admin") {
    res.status(403).json({
      success: false,
      message: "Admin access denied"
    });
    return;
  }

  next();
};
