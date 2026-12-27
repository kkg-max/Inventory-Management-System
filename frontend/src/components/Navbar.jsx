
import "./Navbar.css";
import { useLocation } from "react-router-dom";

function Navbar() {
    const location = useLocation();
    const pageTitle = location.pathname === "/products"
        ? "Products"
        : location.pathname === "/inventory"
            ? "Inventory"
            : location.pathname === "/transactions"
                ? "Transactions"
                : "Dashboard";
    return (
        <header className="navbar">
            <div className="navbar-title">
                <h2>{pageTitle}</h2>
                <p>Welcome back! Here's what's happening with your inventory.</p>
            </div>

            <div className="navbar-actions">
                <button className="notification-btn">♧</button>

                <div className="navbar-date">
                    {new Date().toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric"
                    })}
                </div>
            </div>
        </header>
    );
}

export default Navbar;
