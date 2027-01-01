const User = require("../Models/users.model");
const ApiError = require("../Utils/ApiError");
const bcrypt = require("bcryptjs");

// Get all users
const getAllUsers = async (req, res, next) => {
    try {
        const users = await User.find()
            .select("-password")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            message: "Users fetched successfully",
            count: users.length,
            data: users
        });

    } catch (error) {
        next(error);
    }
};

// Create a new user
const createUser = async (req, res, next) => {
    try {
        const { name, email, password, role } = req.body;

        if (!name || !email || !password) {
            throw new ApiError(
                400,
                "Name, email and password are required"
            );
        }

        const userRole = role || "Staff";

        if (!["Admin", "Staff"].includes(userRole)) {
            throw new ApiError(400, "Invalid user role");
        }

        // Only Super Admin can create Admin accounts
        if (userRole === "Admin" && !req.user.isSuperAdmin) {
            throw new ApiError(
                403,
                "Only Super Admin can create Admin accounts"
            );
        }

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            throw new ApiError(409, "Email already registered");
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const user = await User.create({
            name,
            email,
            password: hashedPassword,
            role: userRole
        });

        return res.status(201).json({
            success: true,
            message: "User created successfully",
            data: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                isActive: user.isActive
            }
        });

    } catch (error) {
        next(error);
    }
};

// Update user role
const updateUserRole = async (req, res, next) => {
    try {
        const { role } = req.body;
        const { id } = req.params;

        if (!["Admin", "Staff"].includes(role)) {
            throw new ApiError(400, "Invalid user role");
        }

        // Only Super Admin can assign Admin role
        if (role === "Admin" && !req.user.isSuperAdmin) {
            throw new ApiError(
                403,
                "Only Super Admin can assign Admin role"
            );
        }

        const existingUser = await User.findById(id);

        if (!existingUser) {
            throw new ApiError(404, "User not found");
        }

        // Protect Super Admin account
        if (existingUser.isSuperAdmin) {
            throw new ApiError(
                403,
                "Super Admin role cannot be modified"
            );
        }

        // Prevent Admin from changing their own role
        if (req.user._id.toString() === id) {
            throw new ApiError(
                400,
                "You cannot change your own role"
            );
        }

        // Prevent demoting the last active Admin
        if (
            existingUser.role === "Admin" &&
            existingUser.isActive &&
            role === "Staff"
        ) {
            const adminCount = await User.countDocuments({
                role: "Admin",
                isActive: true
            });

            if (adminCount <= 1) {
                throw new ApiError(
                    400,
                    "Cannot demote the last active Admin"
                );
            }
        }

        existingUser.role = role;
        await existingUser.save();

        return res.status(200).json({
            success: true,
            message: "User role updated successfully",
            data: existingUser
        });

    } catch (error) {
        next(error);
    }
};

// Update user account status
const updateUserStatus = async (req, res, next) => {
    try {
        const { isActive } = req.body;
        const { id } = req.params;

        if (typeof isActive !== "boolean") {
            throw new ApiError(400, "isActive must be a boolean value");
        }

        const existingUser = await User.findById(id);

        if (!existingUser) {
            throw new ApiError(404, "User not found");
        }

        // Protect Super Admin account
        if (existingUser.isSuperAdmin) {
            throw new ApiError(
                403,
                "Super Admin account cannot be modified"
            );
        }

        // Prevent Admin from deactivating their own account
        if (req.user._id.toString() === id && !isActive) {
            throw new ApiError(400, "You cannot deactivate your own account");
        }

        const user = await User.findByIdAndUpdate(
            id,
            { isActive },
            { new: true, runValidators: true }
        ).select("-password");

        if (!user) {
            throw new ApiError(404, "User not found");
        }

        return res.status(200).json({
            success: true,
            message: "User status updated successfully",
            data: user
        });

    } catch (error) {
        next(error);
    }
};

module.exports = {
    getAllUsers,
    createUser,
    updateUserRole,
    updateUserStatus
};