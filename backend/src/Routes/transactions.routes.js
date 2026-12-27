const express = require("express");
const router = express.Router();

const {
    stockIn,
    stockOut,
    getAllTransactions
} = require("../Controllers/transactions.controller");

// Stock In
router.post("/stock-in/:productId", stockIn);

// Stock Out
router.post("/stock-out/:productId", stockOut);

// Get All Transactions
router.get("/allTransactions", getAllTransactions);

module.exports = router;