import mongoose from "mongoose";
import os from "node:os";

export const connectDatabase = async (uri: string): Promise<void> => {
  if (!uri || !uri.trim()) {
    throw new Error("MongoDB connection string is required");
  }

  try {
    await mongoose.connect(uri, {
      runtimeAdapters: {
        os,
      },
    });

    console.log("MongoDB connected successfully");
  } catch (error) {
    console.error("MongoDB connection failed:", error);
    throw error;
  }
};
