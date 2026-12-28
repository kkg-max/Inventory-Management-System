const User = require("../Models/users.model");
const ApiError = require("../Utils/ApiError");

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

// Update user role
// Update user role
const updateUserRole = async (req, res, next) => {
    try {
        const { role } = req.body;
        const { id } = req.params;

        if (!["Admin", "Staff"].includes(role)) {
            throw new ApiError(400, "Invalid user role");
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
    updateUserRole,
    updateUserStatus
};