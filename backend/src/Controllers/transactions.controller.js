const Product = require("../Models/products.model");
const Transaction = require("../Models/transactions.model");
const ApiError = require("../Utils/ApiError");
const mongoose = require("mongoose");

// Record stock in
const stockIn = async (req, res, next) => {
    try {
        const { productId } = req.params;
        const { quantity, note } = req.body;

        if (!Number.isSafeInteger(quantity) || quantity <= 0) {
            throw new ApiError(
                400,
                "Quantity must be a positive safe integer"
            );
        }

        if (note !== undefined && typeof note !== "string") {
            throw new ApiError(
                400,
                "Note must be a string"
            );
        }

        const session = await mongoose.startSession();

        let transaction;
        let updatedProduct;

        try {
            await session.withTransaction(async () => {
                const product = await Product.findOne({ productId })
                    .session(session);

                if (!product) {
                    throw new ApiError(404, "Product not found");
                }

                const previousQuantity = product.quantity;
                const newQuantity = previousQuantity + quantity;

                product.quantity = newQuantity;
                await product.save({ session });

                updatedProduct = product;

                [transaction] = await Transaction.create([{
                    product: product._id,
                    performedBy: req.user.id,
                    productId: product.productId,
                    productName: product.name,
                    type: "Stock In",
                    quantity,
                    previousQuantity,
                    newQuantity,
                    note
                }], { session });
            });

            return res.status(201).json({
                success: true,
                message: "Stock added successfully",
                data: {
                    product: updatedProduct,
                    transaction
                }
            });

        } finally {
            await session.endSession();
        }

    } catch (error) {
        next(error);
    }
};

// Record stock out
const stockOut = async (req, res, next) => {
    try {
        const { productId } = req.params;
        const { quantity, note } = req.body;

        if (!Number.isSafeInteger(quantity) || quantity <= 0) {
            throw new ApiError(
                400,
                "Quantity must be a positive safe integer"
            );
        }

        if (note !== undefined && typeof note !== "string") {
            throw new ApiError(
                400,
                "Note must be a string"
            );
        }

        const session = await mongoose.startSession();

        let transaction;
        let updatedProduct;

        try {
            await session.withTransaction(async () => {
                const product = await Product.findOne({ productId })
                    .session(session);

                if (!product) {
                    throw new ApiError(404, "Product not found");
                }

                if (product.quantity < quantity) {
                    throw new ApiError(
                        400,
                        "Insufficient stock available"
                    );
                }

                const previousQuantity = product.quantity;
                const newQuantity = previousQuantity - quantity;

                product.quantity = newQuantity;
                await product.save({ session });

                updatedProduct = product;

                [transaction] = await Transaction.create([{
                    product: product._id,
                    performedBy: req.user.id,
                    productId: product.productId,
                    productName: product.name,
                    type: "Stock Out",
                    quantity,
                    previousQuantity,
                    newQuantity,
                    note
                }], { session });
            });

            return res.status(201).json({
                success: true,
                message: "Stock removed successfully",
                data: {
                    product: updatedProduct,
                    transaction
                }
            });

        } finally {
            await session.endSession();
        }

    } catch (error) {
        next(error);
    }
};

// Get all transactions
const getAllTransactions = async (req, res, next) => {
    try {
        const transactions = await Transaction.find()
            .populate("performedBy", "name email")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            message: "Transactions fetched successfully",
            data: transactions
        });

    } catch (error) {
        next(error);
    }
};

module.exports = {
    stockIn,
    stockOut,
    getAllTransactions
};