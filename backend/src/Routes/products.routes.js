// This file defines the API endpoint.

const express = require("express");
const router = express.Router();
const {
    verifyToken,
    authorizeRoles
} = require("../Middlewares/auth.middleware");

const {
    createProduct,
    getAllProducts,
    productById,
    updateProductComplete,
    updateSomeInfo,
    deleteAllProducts,
    deleteProductById
} = require("../Controllers/products.controller");

// Create Product - Admin and Staff
router.post("/post", verifyToken, createProduct);

// View Products - Admin and Staff
router.get("/allProducts", verifyToken, getAllProducts);
router.get("/productbyId/:productId", verifyToken, productById);

// Update Product - Admin and Staff
router.put("/updateProductComplete/:productId", verifyToken, updateProductComplete);
router.patch("/updateSomeInfo/:productId", verifyToken, updateSomeInfo);

// Delete Products - Admin only
router.delete("/deleteAll", verifyToken, authorizeRoles("Admin"), deleteAllProducts);
router.delete("/deleteProductById/:productId", verifyToken, authorizeRoles("Admin"), deleteProductById);
module.exports = router;
