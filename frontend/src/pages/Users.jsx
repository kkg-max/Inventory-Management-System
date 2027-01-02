import { useEffect, useState, useCallback } from "react";
import AddUser from "../components/AddUser";
import apiFetch from "../utils/api";
import "./Users.css";

import { useAuth } from "../context/AuthContext";

function Users() {
    const { user: currentUser } = useAuth();

    const [showAddUser, setShowAddUser] = useState(false);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [searchTerm, setSearchTerm] = useState("");

    const fetchUsers = useCallback(async () => {
        try {
            setError("");

            const response = await apiFetch("/users/allUsers");
            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Failed to fetch users");
            }

            setUsers(result.data);

        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    }, []);

    const handleRoleChange = async (userId, newRole) => {
        try {
            const response = await apiFetch(`/users/updateRole/${userId}`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ role: newRole })
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Failed to update role");
            }

            fetchUsers();

        } catch (error) {
            setError(error.message);
        }
    };

    const handleStatusChange = async (userId, newStatus) => {
        try {
            const response = await apiFetch(`/users/updateStatus/${userId}`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ isActive: newStatus })
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Failed to update status");
            }

            fetchUsers();

        } catch (error) {
            setError(error.message);
        }
    };

    const filteredUsers = users.filter((user) => {
        const search = searchTerm.toLowerCase();

        return (
            user.name.toLowerCase().includes(search) ||
            user.email.toLowerCase().includes(search) ||
            user.role.toLowerCase().includes(search)
        );
    });

    useEffect(() => {
        Promise.resolve().then(() => {
            fetchUsers();
        });
    }, [fetchUsers]);

    return (
        <div className="users-page">
            <div className="users-header">
                <div>
                    <h2>User Management</h2>
                    <p>Manage user accounts, roles and access status.</p>
                </div>

                <button
                    className="add-user-btn"
                    onClick={() => setShowAddUser(true)}
                >
                    + Add User
                </button>
            </div>
            <div className="users-search">
                <input
                    type="text"
                    placeholder="Search by name, email or role..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>
            {loading && <p>Loading users...</p>}

            {error && <p className="form-error">{error}</p>}

            {!loading && !error && (
                <div className="users-table-container">
                    <table className="users-table">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Role</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {filteredUsers.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="empty-users">
                                        No users found.
                                    </td>
                                </tr>
                            ) : (
                                filteredUsers.map((user) => (
                                    <tr key={user._id}>
                                        <td>{user.name}</td>
                                        <td>{user.email}</td>
                                        <td>
                                            {user.isSuperAdmin ? (
                                                <span>Super Admin</span>
                                            ) : user._id === currentUser?.id ? (
                                                <span>{user.role}</span>
                                            ) : (
                                                <select
                                                    value={user.role}
                                                    onChange={(e) =>
                                                        handleRoleChange(user._id, e.target.value)
                                                    }
                                                >
                                                    <option value="Staff">Staff</option>
                                                    <option value="Admin">Admin</option>
                                                </select>
                                            )}
                                        </td>
                                        <td>
                                            {user.isSuperAdmin || user._id === currentUser?.id ? (
                                                <span>Active</span>
                                            ) : (
                                                <select
                                                    value={user.isActive ? "true" : "false"}
                                                    onChange={(e) =>
                                                        handleStatusChange(
                                                            user._id,
                                                            e.target.value === "true"
                                                        )
                                                    }
                                                >
                                                    <option value="true">Active</option>
                                                    <option value="false">Inactive</option>
                                                </select>
                                            )}
                                        </td>
                                        <td>—</td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            )}

            {showAddUser && (
                <AddUser
                    onClose={() => setShowAddUser(false)}
                    onUserAdded={() => {
                        setShowAddUser(false);
                        fetchUsers();
                    }}
                />
            )}
        </div>
    );
}

export default Users;