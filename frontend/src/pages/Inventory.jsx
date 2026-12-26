import { useEffect, useState } from "react";
import "./Inventory.css";

function Inventory() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [searchTerm, setSearchTerm] = useState("");

    useEffect(() => {
        const fetchProducts = async () => {
            try {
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

        fetchProducts();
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

    const filteredProducts = products.filter((product) =>
        product.productId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.category.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="inventory-page">
            <h2>Inventory Management</h2>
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

                    <div className="inventory-table-section">
                        <h2>Inventory Details</h2>

                        <input
                            type="text"
                            className="inventory-search"
                            placeholder="Search by ID, name or category..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />

                        <button
                            onClick={() => setSearchTerm("")}
                            disabled={!searchTerm}
                        >
                            Clear
                        </button>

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
                                {filteredProducts.map((product) => (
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