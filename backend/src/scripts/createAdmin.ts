
import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

import { connectDatabase } from "../config/database";
import User from "../models/User";

const createAdmin = async (): Promise<void> => {
  try {
    const mongoUri = process.env.MONGODB_URI;
    const name = process.env.ADMIN_NAME;
    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD;

    if (!mongoUri || !name || !email || !password) {
      throw new Error(
        "MONGODB_URI, ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD are required"
      );
    }

    if (password.length < 12) {
      throw new Error("Admin password must contain at least 12 characters");
    }

    await connectDatabase(mongoUri);

    const existingAdmin = await User.findOne({ email });

    if (existingAdmin) {
      throw new Error(
        "An account with this email already exists. No changes were made."
      );
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const admin = await User.create({
      name,
      email,
      passwordHash,
      role: "admin",
    });

    console.log("Admin account created successfully.");
    console.log(`Admin email: ${admin.email}`);
  } catch (error) {
    console.error(
      "Admin creation failed:",
      error instanceof Error ? error.message : error
    );
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

void createAdmin();
