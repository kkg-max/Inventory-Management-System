
import AddProduct from "../components/AddProduct";
import { useEffect, useState } from "react";
import "./Dashboard.css";

function Dashboard() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [showAddProduct, setShowAddProduct] = useState(false);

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

    useEffect(() => {
        fetchProducts();
    }, []);

    const totalProducts = products.length;

    const totalQuantity = products.reduce(
        (total, product) => total + product.quantity,
        0
    );

    const lowStock = products.filter(
        (product) => product.quantity < 5
    ).length;

    const totalCategories = new Set(
        products.map((product) => product.category)
    ).size;

    const recentProducts = [...products]
        .sort(
            (a, b) =>
                new Date(b.createdAt) - new Date(a.createdAt)
        )
        .slice(0, 5);

    const statistics = [
        {
            title: "Total Products",
            value: loading ? "..." : totalProducts,
            description: "Products registered"
        },
        {
            title: "Total Quantity",
            value: loading ? "..." : totalQuantity,
            description: "Units in inventory"
        },
        {
            title: "Low Stock",
            value: loading ? "..." : lowStock,
            description: "Products needing attention"
        },
        {
            title: "Out of Stock",
            value: loading ? "..." : products.filter(
                (product) => product.quantity === 0
            ).length,
            description: "Products with zero quantity"
        },
        {
            title: "Categories",
            value: loading ? "..." : totalCategories,
            description: "Product categories"
        }
    ];

    return (
        <div className="dashboard-content">
            <div className="dashboard-heading">
                <div>
                    <h2>Overview</h2>
                    <p>Monitor your products and inventory performance.</p>
                </div>

                <button
                    className="add-product-btn"
                    onClick={() => setShowAddProduct(true)}
                >
                    + Add Product
                </button>
            </div>

            {error && (
                <p className="dashboard-error">
                    {error}
                </p>
            )}

            <div className="stats-grid">
                {statistics.map((item, index) => (
                    <div className="stat-card" key={index}>
                        <p className="stat-title">{item.title}</p>
                        <h2 className="stat-value">{item.value}</h2>
                        <p className="stat-description">
                            {item.description}
                        </p>
                    </div>
                ))}
            </div>

            <div className="dashboard-placeholder">
                <h3>Recent Products</h3>

                {loading ? (
                    <p>Loading products...</p>
                ) : recentProducts.length === 0 ? (
                    <p>Your inventory is empty. Add your first product!</p>
                ) : (
                    <div className="recent-products-table">
                        <table>
                            <thead>
                                <tr>
                                    <th>Product ID</th>
                                    <th>Name</th>
                                    <th>Category</th>
                                    <th>Price</th>
                                    <th>Quantity</th>
                                    <th>Stock Status</th>
                                </tr>
                            </thead>

                            <tbody>
                                {recentProducts.map((product) => (
                                    <tr key={product._id}>
                                        <td>{product.productId}</td>
                                        <td>{product.name}</td>
                                        <td>{product.category}</td>
                                        <td>₹{product.price}</td>
                                        <td>{product.quantity}</td>
                                        <td>
                                            <span className={
                                                product.quantity === 0
                                                    ? "out-of-stock"
                                                    : product.quantity < 5
                                                        ? "low-stock"
                                                        : "in-stock"
                                            }>
                                                {product.quantity === 0
                                                    ? "Out of Stock"
                                                    : product.quantity < 5
                                                        ? "Low Stock"
                                                        : "In Stock"}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
            {showAddProduct && (
                <AddProduct
                    onClose={() => setShowAddProduct(false)}
                    onProductAdded={() => {
                        setShowAddProduct(false);
                        fetchProducts();
                    }}
                />
            )}
        </div>
    );
}

export default Dashboard;
