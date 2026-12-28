
import { Routes, Route, Outlet } from "react-router-dom";

import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";

import Dashboard from "./pages/Dashboard";
import Products from "./pages/Products";
import Inventory from "./pages/Inventory";
import Transactions from "./pages/Transactions";
import Login from "./pages/Login";

import ProtectedRoute from "./routes/ProtectedRoute";

import "./App.css";

function AppLayout() {
    return (
        <div className="app-container">
            <Sidebar />

            <main className="main-content">
                <Navbar />
                <Outlet />
            </main>
        </div>
    );
}

function App() {
    return (
        <Routes>
            {/* Public Route */}
            <Route path="/login" element={<Login />} />

            {/* Protected Routes */}
            <Route element={<ProtectedRoute />}>
                <Route element={<AppLayout />}>
                    <Route path="/" element={<Dashboard />} />
                    <Route path="/products" element={<Products />} />
                    <Route path="/inventory" element={<Inventory />} />
                    <Route path="/transactions" element={<Transactions />} />
                </Route>
            </Route>
        </Routes>
    );
}

export default App;
