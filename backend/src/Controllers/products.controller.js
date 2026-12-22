const Product = require("../Models/products.model");
const Counter = require("../Models/counter.model");
const ApiError = require("../Utils/ApiError");
const mongoose = require("mongoose");

// Reusable validation function
const validateProduct = (data, isPartial = false) => {
    const {
        name,
        price,
        quantity,
        category,
        description
    } = data;

    // Required fields
    if (!isPartial) {
        if (
            typeof name !== "string" || !name.trim() ||
            price === undefined || price === null ||
            quantity === undefined || quantity === null ||
            typeof category !== "string" || !category.trim()
        ) {
            throw new ApiError(
                400,
                "Please provide valid required fields"
            );
        }
    }

    // Validate name
    if ("name" in data &&
        (typeof name !== "string" || !name.trim())) {
        throw new ApiError(
            400,
            "Name must be a non-empty string"
        );
    }

    // Validate price
    if ("price" in data &&
        (typeof price !== "number" ||
            !Number.isFinite(price) || price <= 0)) {
        throw new ApiError(
            400,
            "Price must be a positive number"
        );
    }

    // Validate quantity
    if ("quantity" in data &&
        (typeof quantity !== "number" ||
            !Number.isInteger(quantity) || quantity < 0)) {
        throw new ApiError(
            400,
            "Quantity must be a non-negative integer"
        );
    }

    // Validate category
    if ("category" in data &&
        (typeof category !== "string" || !category.trim())) {
        throw new ApiError(
            400,
            "Category must be a non-empty string"
        );
    }

    // Validate description
    if (description !== undefined &&
        typeof description !== "string") {
        throw new ApiError(
            400,
            "Description must be a string"
        );
    }
};

// Create product
const createProduct = async (req, res, next) => {
    try {
        validateProduct(req.body);

        const {
            name, price, quantity, category, description
        } = req.body;

        const session = await mongoose.startSession();

        let product;
        let counter;

        try {
            await session.withTransaction(async () => {
                product = new Product({
                    name: name.trim(),
                    price,
                    quantity,
                    category: category.trim(),
                    description
                });

                await product.save({ session });

                counter = await Counter.findOneAndUpdate(
                    { _id: "productId" },
                    { $inc: { totalProducts: 1 } },
                    {
                        new: true,
                        upsert: true,
                        session
                    }
                );
            });

            return res.status(201).json({
                success: true,
                message: "Product created successfully",
                data: product,
                totalProducts: counter.totalProducts
            });

        } finally {
            await session.endSession();
        }

    } catch (error) {
        next(error);
    }
};

// Get all products
const getAllProducts = async (req, res, next) => {
    try {
        const products = await Product.find();

        return res.status(200).json({
            success: true,
            count: products.length,
            data: products
        });

    } catch (error) {
        next(error);
    }
};

// Get product by ID
const productById = async (req, res, next) => {
    try {
        const { productId } = req.params;

        const product = await Product.findOne({ productId });

        if (!product) {
            throw new ApiError(404, "Product not found");
        }

        return res.status(200).json({
            success: true,
            data: product
        });

    } catch (error) {
        next(error);
    }
};

// Update complete product
const updateProductComplete = async (req, res, next) => {
    try {
        const { productId } = req.params;

        validateProduct(req.body);

        const {
            name, price, quantity, category, description
        } = req.body;

        const product = await Product.findOneAndUpdate(
            { productId },
            {
                name: name.trim(),
                price,
                quantity,
                category: category.trim(),
                description: description ?? ""
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!product) {
            throw new ApiError(404, "Product not found");
        }

        return res.status(200).json({
            success: true,
            message: "Product updated successfully",
            data: product
        });

    } catch (error) {
        next(error);
    }
};

// Update some product information
const updateSomeInfo = async (req, res, next) => {
    try {
        const { productId } = req.params;

        const allowedFields = [
            "name",
            "price",
            "quantity",
            "category",
            "description"
        ];

        if (Object.keys(req.body).length === 0) {
            throw new ApiError(
                400,
                "Please provide at least one field to update"
            );
        }

        const updateData = {};

        for (const key of Object.keys(req.body)) {
            if (!allowedFields.includes(key)) {
                throw new ApiError(400, `Invalid field: ${key}`);
            }

            updateData[key] = req.body[key];
        }

        // Validate only provided fields
        validateProduct(updateData, true);

        if ("name" in updateData) {
            updateData.name = updateData.name.trim();
        }

        if ("category" in updateData) {
            updateData.category = updateData.category.trim();
        }

        if ("description" in updateData) {
            updateData.description =
                updateData.description.trim();
        }

        const product = await Product.findOneAndUpdate(
            { productId },
            { $set: updateData },
            {
                new: true,
                runValidators: true
            }
        );

        if (!product) {
            throw new ApiError(404, "Product not found");
        }

        return res.status(200).json({
            success: true,
            message: "Product updated successfully",
            data: product
        });

    } catch (error) {
        next(error);
    }
};

// Delete all products
const deleteAllProducts = async (req, res, next) => {
    try {
        const session = await mongoose.startSession();

        let result;
        let counter;

        try {
            await session.withTransaction(async () => {
                result = await Product.deleteMany({})
                    .session(session);

                counter = await Counter.findOneAndUpdate(
                    { _id: "productId" },
                    { $set: { totalProducts: 0 } },
                    {
                        new: true,
                        upsert: true,
                        session
                    }
                );
            });

            return res.status(200).json({
                success: true,
                message: "All products deleted successfully",
                deletedCount: result.deletedCount,
                totalProducts: counter.totalProducts
            });

        } finally {
            await session.endSession();
        }

    } catch (error) {
        next(error);
    }
};

// Delete product by ID
const deleteProductById = async (req, res, next) => {
    try {
        const { productId } = req.params;
        const session = await mongoose.startSession();

        let product;
        let counter;

        try {
            await session.withTransaction(async () => {
                product = await Product.findOneAndDelete(
                    { productId },
                    { session }
                );

                if (!product) {
                    throw new ApiError(
                        404,
                        "Product not found"
                    );
                }

                counter = await Counter.findOneAndUpdate(
                    {
                        _id: "productId",
                        totalProducts: { $gt: 0 }
                    },
                    {
                        $inc: { totalProducts: -1 }
                    },
                    {
                        new: true,
                        session
                    }
                );

                if (!counter) {
                    throw new ApiError(
                        500,
                        "Product counter is missing or inconsistent"
                    );
                }
            });

            return res.status(200).json({
                success: true,
                message: "Product deleted successfully",
                data: product,
                totalProducts: counter.totalProducts
            });

        } finally {
            await session.endSession();
        }

    } catch (error) {
        next(error);
    }
};

module.exports = {
    createProduct,
    getAllProducts,
    productById,
    updateProductComplete,
    updateSomeInfo,
    deleteAllProducts,
    deleteProductById
};