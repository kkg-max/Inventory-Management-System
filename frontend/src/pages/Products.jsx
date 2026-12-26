
import { useState, useEffect } from "react";
import "./Products.css";
import AddProduct from "../components/AddProduct";
import EditProduct from "../components/EditProduct";

function Products() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [searchTerm, setSearchTerm] = useState("");
    const [showAddProduct, setShowAddProduct] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState(null);


    const fetchProducts = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await fetch(
                "http://localhost:5000/api/products/allProducts"
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Failed to fetch products");
            }

            setProducts(result.data);
        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteProduct = async (productId) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this product? This action cannot be undone."
        );

        if (!confirmDelete) {
            return;
        }

        try {
            const response = await fetch(
                `http://localhost:5000/api/products/deleteProductById/${productId}`,
                {
                    method: "DELETE"
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Failed to delete product");
            }

            alert(result.message);

            await fetchProducts();

        } catch (error) {
            alert(error.message);
        }
    };

    useEffect(() => {
        const loadProducts = async () => {
            await fetchProducts();
        };

        loadProducts();
    }, []);


    const filteredProducts = products.filter((product) => {
        const searchValue = searchTerm.trim().toLowerCase();

        return (
            product.productId?.toLowerCase().includes(searchValue) ||
            product.name?.toLowerCase().includes(searchValue) ||
            product.category?.toLowerCase().includes(searchValue)
        );
    });

    return (
        <div className="products-content">
            <div className="products-heading">
                <div>
                    <h2>Products</h2>
                    <p>Manage, track and update your inventory.</p>
                    <p className="product-count">
                        Showing {filteredProducts.length} of {products.length} products
                    </p>
                </div>

                <button
                    className="add-product-btn"
                    onClick={() => setShowAddProduct(true)}
                >
                    + New Product
                </button>
            </div>

            <div className="products-toolbar">
                <input
                    type="text"
                    placeholder="Search products..."
                    className="product-search"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === "Escape") {
                            setSearchTerm("");
                        }
                    }}
                />

                {searchTerm && (
                    <button
                        className="clear-search-btn"
                        onClick={() => setSearchTerm("")}
                    >
                        ×
                    </button>
                )}
            </div>

            <div className="products-table-container">
                <table className="products-table">
                    <thead>
                        <tr>
                            <th>Product ID</th>
                            <th>Product Name</th>
                            <th>Category</th>
                            <th>Price</th>
                            <th>Quantity</th>
                            <th>Stock Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>

                    <tbody>
                        {loading ? (
                            <tr>
                                <td colSpan="7" className="empty-products">
                                    Loading your inventory...
                                </td>
                            </tr>
                        ) : error ? (
                            <tr>
                                <td colSpan="7" className="empty-products">
                                    {error}
                                </td>
                            </tr>
                        ) : filteredProducts.length === 0 ? (
                            <tr>
                                <td colSpan="7" className="empty-products">
                                    {products.length === 0
                                        ? "No products available. Add your first product!"
                                        : `No products found for "${searchTerm.trim()}".`}
                                </td>
                            </tr>
                        ) : (
                            filteredProducts.map((product) => (
                                <tr key={product._id}>
                                    <td>{product.productId}</td>
                                    <td>{product.name}</td>
                                    <td>{product.category}</td>
                                    <td>
                                        ₹{Number(product.price).toLocaleString("en-IN", {
                                            minimumFractionDigits: 2,
                                            maximumFractionDigits: 2
                                        })}
                                    </td>
                                    <td>{product.quantity}</td>

                                    <td>
                                        <span className={product.quantity < 5 ? "low-stock" : "in-stock"}>
                                            {product.quantity < 5 ? "Low Stock" : "In Stock"}
                                        </span>
                                    </td>

                                    <td>
                                        <button
                                            className="edit-product-btn"
                                            onClick={() => setSelectedProduct(product)}
                                        >
                                            Edit
                                        </button>

                                        <button
                                            className="delete-product-btn"
                                            onClick={() => handleDeleteProduct(product.productId)}
                                        >
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
            {showAddProduct && (
                <AddProduct
                    onClose={() => setShowAddProduct(false)}
                    onProductAdded={fetchProducts}
                />
            )}
            {selectedProduct && (
                <EditProduct
                    product={selectedProduct}
                    onClose={() => setSelectedProduct(null)}
                    onProductUpdated={fetchProducts}
                />
            )}
        </div>
    );
}

export default Products;
