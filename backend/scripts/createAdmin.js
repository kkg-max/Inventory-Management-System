require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../src/Models/users.model");
const connectDB = require("../src/Database/db");

const createAdmin = async () => {
    try {
        await connectDB();

        const existingUsers = await User.countDocuments();

        if (existingUsers > 0) {
            throw new Error(
                "Admin setup is only allowed before any user is registered."
            );
        }

        const { INITIAL_ADMIN_NAME, INITIAL_ADMIN_EMAIL, INITIAL_ADMIN_PASSWORD } = process.env;

        if (!INITIAL_ADMIN_NAME || !INITIAL_ADMIN_EMAIL || !INITIAL_ADMIN_PASSWORD) {
            throw new Error("Initial Admin credentials are missing from .env");
        }

        if (INITIAL_ADMIN_PASSWORD.length < 8) {
            throw new Error("Admin password must contain at least 8 characters.");
        }

        const hashedPassword = await bcrypt.hash(
            INITIAL_ADMIN_PASSWORD,
            12
        );

        await User.create({
            name: INITIAL_ADMIN_NAME,
            email: INITIAL_ADMIN_EMAIL,
            password: hashedPassword,
            role: "Admin"
        });

        console.log("Initial Admin account created successfully.");

    } catch (error) {
        console.error("Admin setup failed:", error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
};

createAdmin();