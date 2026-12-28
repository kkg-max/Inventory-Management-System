
import { useState } from "react";
import "./EditProduct.css";

import apiFetch from "../utils/api";

function EditProduct({ product, onClose, onProductUpdated }) {
    const [formData, setFormData] = useState({
        name: product.name,
        price: product.price,
        quantity: product.quantity,
        category: product.category,
        description: product.description || ""
    });

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prevData) => ({
            ...prevData,
            [name]: value
        }));
    };


    const handleSubmit = async (e) => {
        e.preventDefault();

        if (Number(formData.price) <= 0 || Number(formData.quantity) < 0) {
            alert("Price must be greater than 0 and quantity cannot be negative.");
            return;
        }

        try {
            const response = await apiFetch(
                `/products/updateProductComplete/${product.productId}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        name: formData.name.trim(),
                        price: Number(formData.price),
                        quantity: Number(formData.quantity),
                        category: formData.category.trim(),
                        description: formData.description.trim()
                    })
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Failed to update product");
            }

            alert(result.message);

            onProductUpdated?.();
            onClose();

        } catch (error) {
            alert(error.message);
        }
    };


    return (
        <div className="modal-overlay">
            <div className="edit-product-modal">
                <div className="modal-header">
                    <div>
                        <h2>Edit Product</h2>
                        <p>Update the product details below.</p>
                        <p className="edit-product-id">
                            Product ID: {product.productId}
                        </p>
                    </div>

                    <button
                        type="button"
                        className="modal-close-btn"
                        onClick={onClose}
                    >
                        ×
                    </button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Product Name</label>
                        <input
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label>Price (₹)</label>
                            <input
                                type="number"
                                name="price"
                                min="0.01"
                                step="any"
                                value={formData.price}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Quantity</label>
                            <input
                                type="number"
                                name="quantity"
                                min="0"
                                step="1"
                                value={formData.quantity}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Category</label>
                        <input
                            type="text"
                            name="category"
                            value={formData.category}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Description</label>
                        <textarea
                            name="description"
                            rows="3"
                            value={formData.description}
                            onChange={handleChange}
                        />
                    </div>

                    <div className="modal-actions">
                        <button
                            type="button"
                            className="cancel-btn"
                            onClick={onClose}
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            className="save-product-btn"
                        >
                            Save Changes
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default EditProduct;
