const jwt = require("jsonwebtoken");
const User = require("../Models/users.model");
const ApiError = require("../Utils/ApiError");

// Verify authentication token
const verifyToken = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            throw new ApiError(401, "Authentication required");
        }

        const token = authHeader.split(" ")[1];

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const user = await User.findById(decoded.id);

        if (!user || !user.isActive) {
            throw new ApiError(401, "Invalid or inactive user");
        }

        req.user = user;

        next();

    } catch (error) {
        if (error.name === "JsonWebTokenError" ||
            error.name === "TokenExpiredError") {
            return next(new ApiError(401, "Invalid or expired token"));
        }

        next(error);
    }
};

// Check user role
const authorizeRoles = (...roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            return next(
                new ApiError(403, "You are not authorized to perform this action")
            );
        }

        next();
    };
};

module.exports = { verifyToken, authorizeRoles };