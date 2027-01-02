import { useEffect, useState, useMemo } from "react";
import "./Transactions.css";

import apiFetch from "../utils/api";

function Transactions() {
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [products, setProducts] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [transactionType, setTransactionType] = useState("Stock In");
    const [selectedProduct, setSelectedProduct] = useState("");
    const [quantity, setQuantity] = useState("");
    const [note, setNote] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [typeFilter, setTypeFilter] = useState("All");
    const [dateFilter, setDateFilter] = useState("All");

    useEffect(() => {
        const fetchTransactions = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await apiFetch("/transactions/allTransactions");

                const result = await response.json();

                if (!response.ok) {
                    throw new Error(
                        result.message || "Failed to fetch transactions"
                    );
                }

                setTransactions(result.data);

            } catch (error) {
                setError(error.message);
            } finally {
                setLoading(false);
            }
        };

        fetchTransactions();
    }, []);

    const filteredTransactions = useMemo(() => {
        const search = searchTerm.toLowerCase().trim();

        return transactions.filter((transaction) => {
            const matchesSearch =
                transaction.productId?.toLowerCase().includes(search) ||
                transaction.productName?.toLowerCase().includes(search) ||
                transaction.type?.toLowerCase().includes(search);

            const matchesType =
                typeFilter === "All" || transaction.type === typeFilter;

            const transactionDate = new Date(transaction.createdAt);
            const now = new Date();
            const startDate = new Date(now);

            startDate.setHours(0, 0, 0, 0);

            if (dateFilter === "Today") {
                // Only today's transactions
            } else if (dateFilter === "Last 7 Days") {
                startDate.setDate(startDate.getDate() - 6);
            } else if (dateFilter === "Last 30 Days") {
                startDate.setDate(startDate.getDate() - 29);
            } else {
                startDate.setTime(0);
            }

            const matchesDate =
                dateFilter === "All" ||
                (
                    !Number.isNaN(transactionDate.getTime()) &&
                    transactionDate >= startDate &&
                    transactionDate <= now
                );

            return matchesSearch && matchesType && matchesDate;
        });
    }, [transactions, searchTerm, typeFilter, dateFilter]);

    const totalStockIn = transactions
        .filter((transaction) => transaction.type === "Stock In")
        .reduce((total, transaction) => total + transaction.quantity, 0);

    const totalStockOut = transactions
        .filter((transaction) => transaction.type === "Stock Out")
        .reduce((total, transaction) => total + transaction.quantity, 0);

    const totalTransactions = transactions.length;

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const response = await apiFetch("/products/allProducts");

                const result = await response.json();

                if (!response.ok) {
                    throw new Error(
                        result.message || "Failed to fetch products"
                    );
                }

                setProducts(result.data);

            } catch (error) {
                setError(error.message);
            }
        };

        fetchProducts();
    }, []);

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!selectedProduct || !quantity || Number(quantity) <= 0) {
            setError("Please select a product and enter a valid quantity.");
            return;
        }

        const product = products.find(
            (item) => item.productId === selectedProduct
        );

        if (
            transactionType === "Stock Out" &&
            Number(quantity) > product.quantity
        ) {
            setError(`Only ${product.quantity} units are available in stock.`);
            return;
        }

        try {
            setSubmitting(true);
            setError("");

            const endpoint = transactionType === "Stock In"
                ? "stock-in"
                : "stock-out";

            const response = await apiFetch(
                `/transactions/${endpoint}/${selectedProduct}`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        quantity: Number(quantity),
                        note
                    })
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Transaction failed");
            }

            setQuantity("");
            setNote("");
            setSelectedProduct("");
            setShowForm(false);

            // Refresh transaction history
            const historyResponse = await apiFetch("/transactions/allTransactions");

            const historyResult = await historyResponse.json();

            if (!historyResponse.ok) {
                throw new Error(
                    historyResult.message || "Failed to refresh transactions"
                );
            }

            setTransactions(historyResult.data);

            // Refresh product quantities
            const productsResponse = await apiFetch("/products/allProducts");

            const productsResult = await productsResponse.json();

            if (!productsResponse.ok) {
                throw new Error(
                    productsResult.message || "Failed to refresh products"
                );
            }

            setProducts(productsResult.data);

        } catch (error) {
            setError(error.message);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="transactions-page">
            <h2>Transactions</h2>

            <div className="transaction-summary">
                <div className="summary-card">
                    <h3>Total Stock In</h3>
                    <p>{totalStockIn}</p>
                </div>

                <div className="summary-card">
                    <h3>Total Stock Out</h3>
                    <p>{totalStockOut}</p>
                </div>

                <div className="summary-card">
                    <h3>Total Transactions</h3>
                    <p>{totalTransactions}</p>
                </div>
            </div>

            <div className="transaction-actions">
                <button
                    onClick={() => {
                        setTransactionType("Stock In");
                        setShowForm(true);
                        setError("");
                    }}
                >
                    + Stock In
                </button>

                <button
                    onClick={() => {
                        setTransactionType("Stock Out");
                        setShowForm(true);
                        setError("");
                    }}
                >
                    - Stock Out
                </button>
            </div>

            <div className="transactions-filters">
                <div className="transactions-search">
                    <input
                        type="text"
                        placeholder="Search by product ID, name or type..."
                        value={searchTerm}
                        onChange={(event) => setSearchTerm(event.target.value)}
                    />
                </div>

                <select
                    value={typeFilter}
                    onChange={(event) => setTypeFilter(event.target.value)}
                >
                    <option value="All">All Transactions</option>
                    <option value="Stock In">Stock In</option>
                    <option value="Stock Out">Stock Out</option>
                </select>

                <select
                    value={dateFilter}
                    onChange={(e) => setDateFilter(e.target.value)}
                >
                    <option value="All">All Time</option>
                    <option value="Today">Today</option>
                    <option value="Last 7 Days">Last 7 Days</option>
                    <option value="Last 30 Days">Last 30 Days</option>
                </select>
            </div>

            {showForm && (
                <div className="transaction-form-container">
                    <h3>{transactionType}</h3>

                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label>Select Product</label>

                            <select
                                value={selectedProduct}
                                onChange={(event) =>
                                    setSelectedProduct(event.target.value)
                                }
                                required
                            >
                                <option value="">Choose a product</option>

                                {products.map((product) => (
                                    <option
                                        key={product._id}
                                        value={product.productId}
                                    >
                                        {product.productId} - {product.name}
                                        {" (Stock: " + product.quantity + ")"}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="form-group">
                            <label>Quantity</label>

                            <input
                                type="number"
                                min="1"
                                step="1"
                                value={quantity}
                                onChange={(event) =>
                                    setQuantity(event.target.value)
                                }
                                placeholder="Enter quantity"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Note (Optional)</label>

                            <textarea
                                value={note}
                                onChange={(event) =>
                                    setNote(event.target.value)
                                }
                                placeholder="Enter transaction note"
                            />
                        </div>

                        <button type="submit" disabled={submitting}>
                            {submitting ? "Processing..." : "Submit"}
                        </button>

                        <button
                            type="button"
                            onClick={() => setShowForm(false)}
                            disabled={submitting}
                        >
                            Cancel
                        </button>
                    </form>
                </div>
            )}

            {loading && <p>Loading transactions...</p>}

            {error && <p className="error-message">{error}</p>}

            {!loading && !error && transactions.length === 0 && (
                <p>No transactions found.</p>
            )}

            {!loading && !error && transactions.length > 0 && (
                <div className="transactions-table-container">
                    <table className="transactions-table">
                        <thead>
                            <tr>
                                <th>Date</th>
                                <th>Product ID</th>
                                <th>Product Name</th>
                                <th>Type</th>
                                <th>Quantity</th>
                                <th>Previous Stock</th>
                                <th>New Stock</th>
                                <th>Performed By</th>
                                <th>Note</th>
                            </tr>
                        </thead>

                        <tbody>
                            {filteredTransactions.length === 0 ? (
                                <tr>
                                    <td colSpan="9" className="empty-transactions">
                                        No transactions found.
                                    </td>
                                </tr>
                            ) : (
                                filteredTransactions.map((transaction) => (
                                    <tr key={transaction._id}>
                                        <td>
                                            {new Date(transaction.createdAt).toLocaleString()}
                                        </td>
                                        <td>{transaction.productId}</td>
                                        <td>{transaction.productName}</td>
                                        <td>
                                            <span className={`transaction-type ${transaction.type.toLowerCase().replace(" ", "-")}`}>
                                                {transaction.type}
                                            </span>
                                        </td>
                                        <td>{transaction.quantity}</td>
                                        <td>{transaction.previousQuantity}</td>
                                        <td>{transaction.newQuantity}</td>
                                        <td>{transaction.performedBy?.name || "Unknown"}</td>
                                        <td>{transaction.note || "—"}</td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}

export default Transactions;