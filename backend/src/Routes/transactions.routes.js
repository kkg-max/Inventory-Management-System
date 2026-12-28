const express = require("express");
const router = express.Router();
const { verifyToken } = require("../Middlewares/auth.middleware");

const {
    stockIn,
    stockOut,
    getAllTransactions
} = require("../Controllers/transactions.controller");

// Stock In
router.post("/stock-in/:productId", verifyToken, stockIn);

// Stock Out
router.post("/stock-out/:productId", verifyToken, stockOut);

// Get All Transactions
router.get("/allTransactions", verifyToken, getAllTransactions);

module.exports = router;