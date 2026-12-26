import { useEffect, useState } from "react";
import "./Inventory.css";
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from "recharts";

function Inventory() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [searchTerm, setSearchTerm] = useState("");
    const [stockFilter, setStockFilter] = useState("all");
    const [sortOrder, setSortOrder] = useState("default");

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
        } catch (err) {
            setError(err.message);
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
        (product) => product.quantity > 0 && product.quantity < 5
    ).length;

    const outOfStock = products.filter(
        (product) => product.quantity === 0
    ).length;

    const stockChartData = [
        { name: "In Stock", value: totalProducts - lowStock - outOfStock },
        { name: "Low Stock", value: lowStock },
        { name: "Out of Stock", value: outOfStock }
    ];

    const STOCK_COLORS = ["#16a34a", "#d97706", "#dc2626"];

    const filteredProducts = products.filter((product) => {
        const matchesSearch =
            product.productId.toLowerCase().includes(searchTerm.toLowerCase()) ||
            product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            product.category.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesStock =
            stockFilter === "all" ||
            (stockFilter === "in-stock" && product.quantity >= 5) ||
            (stockFilter === "low-stock" &&
                product.quantity > 0 && product.quantity < 5) ||
            (stockFilter === "out-of-stock" && product.quantity === 0);

        return matchesSearch && matchesStock;
    });

    const sortedProducts = [...filteredProducts].sort((a, b) => {
        if (sortOrder === "low-high") {
            return a.quantity - b.quantity;
        }

        if (sortOrder === "high-low") {
            return b.quantity - a.quantity;
        }

        return 0;
    });

    return (
        <div className="inventory-page">
            <h2>Inventory Management</h2>
            <button
                className="inventory-refresh-btn"
                onClick={fetchProducts}
                disabled={loading}
            >
                {loading ? "Refreshing..." : "Refresh Inventory"}
            </button>
            <p>Manage and monitor your inventory here.</p>
            {loading && <p>Loading inventory...</p>}

            {error && <p>{error}</p>}

            {!loading && !error && (
                <>
                    <div className="inventory-summary">

                        <div className="inventory-card">
                            <h3>Total Products</h3>
                            <h2>{totalProducts}</h2>
                        </div>

                        <div className="inventory-card">
                            <h3>Total Quantity</h3>
                            <h2>{totalQuantity}</h2>
                        </div>

                        <div className="inventory-card">
                            <h3>Low Stock</h3>
                            <h2>{lowStock}</h2>
                        </div>

                        <div className="inventory-card">
                            <h3>Out of Stock</h3>
                            <h2>{outOfStock}</h2>
                        </div>

                    </div>

                    <div className="inventory-chart-section">
                        <h2>Stock Distribution</h2>

                        <ResponsiveContainer width="100%" height={300}>
                            <PieChart>
                                <Pie
                                    data={stockChartData}
                                    dataKey="value"
                                    nameKey="name"
                                    cx="50%"
                                    cy="50%"
                                    outerRadius={100}
                                    label
                                >
                                    {stockChartData.map((entry, index) => (
                                        <Cell
                                            key={entry.name}
                                            fill={STOCK_COLORS[index]}
                                        />
                                    ))}
                                </Pie>

                                <Tooltip />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>

                    <div className="inventory-table-section">
                        <h2>Inventory Details</h2>

                        <input
                            type="text"
                            className="inventory-search"
                            placeholder="Search by ID, name or category..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />

                        <select
                            className="inventory-filter"
                            value={stockFilter}
                            onChange={(e) => setStockFilter(e.target.value)}
                        >
                            <option value="all">All Products</option>
                            <option value="in-stock">In Stock</option>
                            <option value="low-stock">Low Stock</option>
                            <option value="out-of-stock">Out of Stock</option>
                        </select>

                        <select
                            className="inventory-filter"
                            value={sortOrder}
                            onChange={(e) => setSortOrder(e.target.value)}
                        >
                            <option value="default">Default Order</option>
                            <option value="low-high">Quantity: Low to High</option>
                            <option value="high-low">Quantity: High to Low</option>
                        </select>

                        <button
                            onClick={() => setSearchTerm("")}
                            disabled={!searchTerm}
                        >
                            Clear
                        </button>

                        <p className="inventory-result-count">
                            Showing {filteredProducts.length} of {totalProducts} products
                        </p>

                        <table>
                            <thead>
                                <tr>
                                    <th>Product ID</th>
                                    <th>Product Name</th>
                                    <th>Category</th>
                                    <th>Price</th>
                                    <th>Quantity</th>
                                    <th>Stock Status</th>
                                </tr>
                            </thead>

                            <tbody>
                                {sortedProducts.map((product) => (
                                    <tr key={product._id}>
                                        <td>{product.productId}</td>
                                        <td>{product.name}</td>
                                        <td>{product.category}</td>
                                        <td>₹{product.price}</td>
                                        <td>{product.quantity}</td>
                                        <td>
                                            <span className={
                                                product.quantity === 0
                                                    ? "stock-out"
                                                    : product.quantity < 5
                                                        ? "stock-low"
                                                        : "stock-in"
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
                                {filteredProducts.length === 0 && (
                                    <tr>
                                        <td colSpan="6" style={{ textAlign: "center" }}>
                                            No products found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </>
            )}
        </div>
    );
}

export default Inventory;