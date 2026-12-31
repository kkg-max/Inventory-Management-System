
import { NavLink } from "react-router-dom";
import "./Sidebar.css";
import { useAuth } from "../context/AuthContext";

function Sidebar() {
    const { user } = useAuth();

    return (
        <aside className="sidebar">
            <div className="sidebar-logo">
                <h2>Stock<span>Flow</span></h2>
                <p>Inventory Management</p>
            </div>

            <nav className="sidebar-nav">
                <p className="nav-heading">MENU</p>

                <NavLink
                    to="/"
                    end
                    className={({ isActive }) =>
                        `nav-link ${isActive ? "active" : ""}`
                    }
                >
                    <span>▦</span>
                    Dashboard
                </NavLink>

                <NavLink
                    to="/products"
                    className={({ isActive }) =>
                        `nav-link ${isActive ? "active" : ""}`
                    }
                >
                    <span>📦</span>
                    Products
                </NavLink>

                <NavLink
                    to="/inventory"
                    className={({ isActive }) =>
                        `nav-link ${isActive ? "active" : ""}`
                    }
                >
                    <span>📊</span>
                    Inventory
                </NavLink>

                <NavLink
                    to="/transactions"
                    className={({ isActive }) =>
                        `nav-link ${isActive ? "active" : ""}`
                    }
                >
                    <span>↔</span>
                    Transactions
                </NavLink>

                {user?.role === "Admin" && (
                    <NavLink
                        to="/users"
                        className={({ isActive }) =>
                            `nav-link ${isActive ? "active" : ""}`
                        }
                    >
                        <span>👥</span>
                        Users
                    </NavLink>
                )}

                <p className="nav-heading">GENERAL</p>

                <NavLink
                    to="/settings"
                    className={({ isActive }) =>
                        `nav-link ${isActive ? "active" : ""}`
                    }
                >
                    <span>⚙</span>
                    Settings
                </NavLink>
            </nav>

            <div className="sidebar-footer">
                <div className="user-avatar">
                    {user?.name?.charAt(0).toUpperCase() || "U"}
                </div>
                <div>
                    <h4>{user?.name || "User"}</h4>
                    <p>{user?.role || "Staff"}</p>
                </div>
            </div>
        </aside>
    );
}

export default Sidebar;
