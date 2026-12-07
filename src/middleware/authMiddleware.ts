
import type {
  Request,
  Response,
  NextFunction
} from "express";

import jwt, { type JwtPayload as JsonWebTokenPayload } from "jsonwebtoken";
import mongoose from "mongoose";
import User from "../models/User.js";

// ==========================================
// AUTHENTICATED USER TYPE
// ==========================================

export interface AuthRequest extends Request {
  user?: {
    id: string;
    role: string;
  };
}

// ==========================================
// JWT PAYLOAD TYPE
// ==========================================

interface TokenPayload extends JsonWebTokenPayload {
  userId: string;
}

// ==========================================
// VERIFY LOGIN TOKEN
// ==========================================

export const protect = async (
  req: AuthRequest,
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

    const token = authHeader.slice(7).trim();

    if (!token) {
      res.status(401).json({
        success: false,
        message: "Authentication token missing"
      });
      return;
    }

    const secret = process.env.JWT_SECRET;

    if (!secret) {
      console.error("JWT_SECRET is missing");

      res.status(500).json({
        success: false,
        message: "Server authentication configuration error"
      });
      return;
    }

    // Verify JWT token
    const decoded = jwt.verify(token, secret, {
      algorithms: ["HS256"]
    });

    if (
      typeof decoded === "string" ||
      !("userId" in decoded) ||
      typeof decoded.userId !== "string" ||
      !mongoose.Types.ObjectId.isValid(decoded.userId)
    ) {
      res.status(401).json({
        success: false,
        message: "Invalid authentication token"
      });
      return;
    }

    const payload = decoded as TokenPayload;

    // Find user in MongoDB
    const user = await User.findById(payload.userId)
      .select("_id role isActive");

    if (!user || !user.isActive) {
      res.status(401).json({
        success: false,
        message: "User account not found or inactive"
      });
      return;
    }

    // Attach authenticated user
    req.user = {
      id: user._id.toString(),
      role: String(user.role)
    };

    next();

  } catch (error) {
    if (
      error instanceof jwt.TokenExpiredError
    ) {
      res.status(401).json({
        success: false,
        message: "Session expired. Please login again"
      });
      return;
    }

    if (
      error instanceof jwt.JsonWebTokenError
    ) {
      res.status(401).json({
        success: false,
        message: "Invalid authentication token"
      });
      return;
    }

    console.error("Authentication error:", error);

    res.status(500).json({
      success: false,
      message: "Authentication failed"
    });
  }
};

// ==========================================
// ADMIN ACCESS ONLY
// ==========================================

export const adminOnly = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void => {

  const user = req.user;

  if (!user) {
    res.status(401).json({
      success: false,
      message: "Please login first"
    });
    return;
  }

  if (user.role !== "admin") {
    res.status(403).json({
      success: false,
      message: "Admin access denied"
    });
    return;
  }

  next();
};
