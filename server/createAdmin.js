import mongoose from "mongoose";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import Admin from "./models/Admin.js";

dotenv.config();

const createAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected");

    const username = process.env.ADMIN_USERNAME;
    const password = process.env.ADMIN_PASSWORD;
    if (!username || !password || password.length < 12 || Buffer.byteLength(password,"utf8")>72) throw new Error("Set ADMIN_USERNAME and ADMIN_PASSWORD (at least 12 characters) in your private environment.");
    const hashedPassword = await bcrypt.hash(password, 12);

    await Admin.create({
      username,
      password: hashedPassword,
    });

    console.log("Admin created");
  } catch (error) {
    console.error("Failed to create admin:", error.message);
    process.exitCode=1;
  } finally { await mongoose.disconnect(); }
};

createAdmin();