
import { Request, Response } from "express";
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

// ==========================================
// GET MY PROFILE
// ==========================================

export const getMyProfile = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      res.status(401).json({
        success: false,
        message: "Please login first"
      });
      return;
    }

    const user = await User.findById(userId).select("-password");

    if (!user) {
      res.status(404).json({
        success: false,
        message: "User not found"
      });
      return;
    }

    res.status(200).json({
      success: true,
      user
    });

  } catch (error) {
    console.error("Get profile error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch profile"
    });
  }
};

// ==========================================
// UPDATE MY PROFILE
// ==========================================

export const updateMyProfile = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      res.status(401).json({
        success: false,
        message: "Please login first"
      });
      return;
    }

    const { name, email } = req.body;

    const updateData: {
      name?: string;
      email?: string;
    } = {};

    if (name !== undefined) {
      const cleanName = String(name).trim();

      if (!cleanName) {
        res.status(400).json({
          success: false,
          message: "Name cannot be empty"
        });
        return;
      }

      updateData.name = cleanName;
    }

    if (email !== undefined) {
      const cleanEmail = String(email).trim().toLowerCase();

      if (
        cleanEmail &&
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)
      ) {
        res.status(400).json({
          success: false,
          message: "Invalid email address"
        });
        return;
      }

      if (cleanEmail) {
        updateData.email = cleanEmail;
      } else {
        await User.findByIdAndUpdate(
          userId,
          { $unset: { email: 1 } }
        );
      }
    }

    if (
      Object.keys(updateData).length === 0 &&
      email === undefined
    ) {
      res.status(400).json({
        success: false,
        message: "No profile information provided"
      });
      return;
    }

    const user = await User.findByIdAndUpdate(
      userId,
      { $set: updateData },
      {
        new: true,
        runValidators: true
      }
    ).select("-password");

    if (!user) {
      res.status(404).json({
        success: false,
        message: "User not found"
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user
    });

  } catch (error) {
    console.error("Update profile error:", error);

    const mongoError = error as { code?: number };

    if (mongoError.code === 11000) {
      res.status(409).json({
        success: false,
        message: "Email already registered"
      });
      return;
    }

    res.status(400).json({
      success: false,
      message: "Failed to update profile"
    });
  }
};
