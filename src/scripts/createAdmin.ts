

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

    console.log("Checking existing user...");

    const existingAdmin = await User.findOne({ phone });

    if (existingAdmin) {
      throw new Error(
        "A user with this phone number already exists"
      );
    }

    console.log("Creating admin account...");

    const admin = await User.create({
      name,
      phone,
      password,
      role: "admin",
      isActive: true
    });

    console.log("================================");
    console.log("PharmaGo Admin created successfully");
    console.log("Name:", admin.name);
    console.log("Phone:", admin.phone);
    console.log("Role:", admin.role);
    console.log("================================");

  } finally {
    if (isConnected) {
      await mongoose.disconnect();
    }
  }
};

createAdmin().catch((error: unknown) => {
  console.error("Admin creation failed:");
  console.dir(error, { depth: null });
  process.exitCode = 1;
});
