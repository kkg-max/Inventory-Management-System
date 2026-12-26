
import AddProduct from "../components/AddProduct";
import { useEffect, useState } from "react";
import "./Dashboard.css";

function Dashboard() {
    const LOW_STOCK_LIMIT = 5;
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [lastRefreshed, setLastRefreshed] = useState(null);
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
            setLastRefreshed(new Date());
        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const loadProducts = async () => {
            await fetchProducts();
        };

        loadProducts();
    }, []);

    const totalProducts = products.length;

    const totalQuantity = products.reduce(
        (total, product) => total + product.quantity,
        0
    );

    const lowStock = products.filter(
        (product) => product.quantity > 0 && product.quantity < LOW_STOCK_LIMIT
    ).length;

    const outOfStock = products.filter(
        (product) => product.quantity === 0
    ).length;

    const inventoryAlerts = products
        .filter((product) => product.quantity < LOW_STOCK_LIMIT)
        .sort((a, b) => a.quantity - b.quantity);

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
            value: loading ? "..." : outOfStock,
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
                    {lastRefreshed && (
                        <p className="last-refreshed">
                            Last refreshed: {lastRefreshed.toLocaleString("en-IN")}
                        </p>
                    )}
                </div>

                <div className="dashboard-actions">
                    <button
                        className="refresh-btn"
                        onClick={fetchProducts}
                        disabled={loading}
                    >
                        {loading ? (
                            <span className="refreshing-icon">↻</span>
                        ) : (
                            "↻"
                        )}
                        {loading ? " Refreshing..." : " Refresh"}
                    </button>

                    <button
                        className="add-product-btn"
                        onClick={() => setShowAddProduct(true)}
                        disabled={loading}
                    >
                        + Add Product
                    </button>
                </div>
            </div>

            {error && (
                <p className="dashboard-error">
                    {error}
                </p>
            )}

            <div className="stats-grid">
                {statistics.map((item, index) => (
                    <div
                        className={`stat-card ${item.title === "Low Stock"
                            ? "low-stock-card"
                            : item.title === "Out of Stock"
                                ? "out-of-stock-card"
                                : ""
                            }`}
                        key={index}
                    >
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
                                                    : product.quantity < LOW_STOCK_LIMIT
                                                        ? "low-stock"
                                                        : "in-stock"
                                            }>
                                                {product.quantity === 0
                                                    ? "Out of Stock"
                                                    : product.quantity < LOW_STOCK_LIMIT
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
            <div className="dashboard-placeholder">
                <h3>
                    ⚠️ Inventory Alerts ({loading ? "..." : inventoryAlerts.length})
                </h3>

                {loading ? (
                    <p>Loading alerts...</p>
                ) : inventoryAlerts.length === 0 ? (
                    <p>No inventory alerts. All products are sufficiently stocked!</p>
                ) : (
                    <ul className="inventory-alert-list">
                        {inventoryAlerts.map((product) => (
                            <li
                                key={product._id}
                                className={product.quantity === 0 ? "alert-out-of-stock" : "alert-low-stock"}
                            >
                                {product.productId} - {product.name} ({product.category}) - Quantity: {product.quantity} - {product.quantity === 0
                                    ? "Out of Stock"
                                    : "Low Stock"}
                            </li>
                        ))}
                    </ul>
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
