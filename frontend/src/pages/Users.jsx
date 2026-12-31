import { useState } from "react";
import "./Users.css";

import AddUser from "../components/AddUser";

function Users() {

    const [showAddUser, setShowAddUser] = useState(false);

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
            {showAddUser && (
                <AddUser
                    onClose={() => setShowAddUser(false)}
                    onUserAdded={() => setShowAddUser(false)}
                />
            )}
        </div>
    );
}

export default Users;