import "dotenv/config";
import mongoose from "mongoose";

import connectDB from "../config/database.js";
import User from "../models/User.js";

const createAdmin = async (): Promise<void> => {
  let isConnected = false;

  try {
    const name = process.env.ADMIN_NAME?.trim();
    const phone = process.env.ADMIN_PHONE?.trim();
    const password = process.env.ADMIN_PASSWORD;

    if (!name || !phone || !password) {
      throw new Error(
        "ADMIN_NAME, ADMIN_PHONE and ADMIN_PASSWORD are required"
      );
    }

    if (password.length < 8) {
      throw new Error(
        "Admin password must be at least 8 characters"
      );
    }

    await connectDB();
    isConnected = true;

    const existingAdmin = await User.findOne({ phone });

    if (existingAdmin) {
      throw new Error(
        "A user with this phone number already exists"
      );
    }

    await User.create({
      name,
      phone,
      password,
      role: "admin",
      isActive: true
    });

    console.log("PharmaGo Admin created successfully");

  } finally {
    if (isConnected) {
      await mongoose.disconnect();
    }
  }
};

createAdmin().catch((error: Error) => {
  console.error("Admin creation failed:", error.message);
  process.exitCode = 1;
});
