
const express = require('express');
const cors = require('cors');
const productRoutes = require("./Routes/products.routes");
const transactionRoutes = require("./Routes/transactions.routes");
const authRoutes = require("./Routes/auth.routes");
const usersRoutes = require("./Routes/users.routes");
const errorMiddleware = require("./Middlewares/error.middleware");

const app = express();

// Normal middleware
app.use(express.json());
app.use(cors());

// API routes
app.use('/api/products', productRoutes);
app.use("/api/transactions", transactionRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/users", usersRoutes);

app.use((req, res, next) => {
    res.status(404).json({
        success: false,
        message: "API route not found"
    });
});

// Centralized error handling (must be last)
app.use(errorMiddleware);

module.exports = app;
