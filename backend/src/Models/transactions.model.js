const mongoose = require("mongoose");

const transactionSchema = new mongoose.Schema({
    product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product",
        required: true
    },

    performedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    productId: {
        type: String,
        required: true
    },

    productName: {
        type: String,
        required: true
    },

    type: {
        type: String,
        enum: ["Stock In", "Stock Out"],
        required: true
    },

    quantity: {
        type: Number,
        required: true,
        min: 1
    },

    previousQuantity: {
        type: Number,
        required: true
    },

    newQuantity: {
        type: Number,
        required: true
    },

    note: {
        type: String,
        trim: true,
        maxlength: [500, "Note cannot exceed 500 characters"]
    }

}, { timestamps: true });

const Transaction = mongoose.model("Transaction", transactionSchema);

module.exports = Transaction;