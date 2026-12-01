import mongoose from "mongoose";
import User from "../models/user.model.js";
import { hashPassword } from "../utils/hashing.js";
import env from "../config/env.js";

const createAdmin = async () => {
  try {
    await mongoose.connect(env.mongoUri);

    const email = env.adminEmail;
    const password = env.adminPassword;

    const existingAdmin = await User.findOne({ email });

    if (existingAdmin) {
      console.log("Admin already exists!");
      return;
    }

    const hashedPassword = await hashPassword(password);

    await User.create({
      name: "Admin",
      email,
      password: hashedPassword,
      role: "admin",
    });

    console.log("Admin created successfully!");
  } catch (error) {
    console.error("Failed to create admin:", error.message);
  } finally {
    await mongoose.disconnect();
  }
};

createAdmin();