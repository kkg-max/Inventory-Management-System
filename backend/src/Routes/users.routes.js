const express = require("express");
const router = express.Router();

const {
    verifyToken,
    authorizeRoles
} = require("../Middlewares/auth.middleware");

const {
    getAllUsers,
    updateUserRole,
    updateUserStatus
} = require("../Controllers/users.controller");

// Get all users - Admin only
router.get(
    "/allUsers",
    verifyToken,
    authorizeRoles("Admin"),
    getAllUsers
);

// Update user role - Admin only
router.patch(
    "/updateRole/:id",
    verifyToken,
    authorizeRoles("Admin"),
    updateUserRole
);

// Update user status - Admin only
router.patch(
    "/updateStatus/:id",
    verifyToken,
    authorizeRoles("Admin"),
    updateUserStatus
);

module.exports = router;