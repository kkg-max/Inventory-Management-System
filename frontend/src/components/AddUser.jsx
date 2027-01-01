import { useState } from "react";
import "./AddUser.css";

import apiFetch from "../utils/api";

import { useAuth } from "../context/AuthContext";

function AddUser({ onClose, onUserAdded }) {
    const { user } = useAuth();

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        role: "Staff"
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prevData) => ({
            ...prevData,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setLoading(true);
            setError("");

            const response = await apiFetch("/users/createUser", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(formData)
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Failed to create user");
            }

            onUserAdded();

        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="modal-overlay">
            <div className="modal-content">
                <h2>Add New User</h2>

                <form onSubmit={handleSubmit}>
                    {error && <p className="form-error">{error}</p>}
                    <label>Name</label>
                    <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="Enter full name"
                        required
                    />

                    <label>Email</label>
                    <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="Enter email address"
                        required
                    />

                    <label>Password</label>
                    <input
                        type="password"
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        placeholder="Enter password"
                        required
                    />

                    <label>Role</label>
                    <select
                        name="role"
                        value={formData.role}
                        onChange={handleChange}
                    >
                        <option value="Staff">Staff</option>

                        {user?.isSuperAdmin && (
                            <option value="Admin">Admin</option>
                        )}
                    </select>

                    <div className="modal-actions">
                        <button type="button" onClick={onClose}>
                            Cancel
                        </button>

                        <button type="submit" disabled={loading}>
                            {loading ? "Creating..." : "Add User"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default AddUser;