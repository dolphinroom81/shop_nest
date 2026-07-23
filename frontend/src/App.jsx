import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";

import Home from "./pages/Home";
import Order from "./pages/Order";
import GrabOrder from "./pages/GrabOrder";
import Invite from "./pages/Invite";
import Account from "./pages/Account";
import WithdrawalHistory from "./pages/WithdrawalHistory";
import Recharge from "./pages/Recharge";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Admin from "./pages/Admin"; // 1. Import Admin page

// Helper component to guard private routes
const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem("userToken");
  return token ? children : <Navigate to="/login" replace />;
};

// 2. Helper component to guard Admin-only routes
const AdminRoute = ({ children }) => {
  const token = localStorage.getItem("userToken");
  const userData = JSON.parse(localStorage.getItem("userData") || "{}");

  // Redirect to home if user is not logged in or not an admin
  if (!token || !userData.isAdmin) {
    return <Navigate to="/" replace />;
  }

  return children;
};

function App() {
  return (
    <div>
      <Navbar />
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        {/* Protected User Routes */}
        <Route path="/" element={<ProtectedRoute><Home /></ProtectedRoute>} />
        <Route path="/order" element={<ProtectedRoute><Order /></ProtectedRoute>} />
        <Route path="/grab-order" element={<ProtectedRoute><GrabOrder /></ProtectedRoute>} />
        <Route path="/invite" element={<ProtectedRoute><Invite /></ProtectedRoute>} />
        <Route path="/account" element={<ProtectedRoute><Account /></ProtectedRoute>} />
        <Route path="/withdrawal-history" element={<ProtectedRoute><WithdrawalHistory /></ProtectedRoute>} />
        <Route path="/recharge-history" element={<ProtectedRoute><Recharge /></ProtectedRoute>} />
        
        {/* 3. Protected Admin Route */}
        <Route 
          path="/admin" 
          element={
            <AdminRoute>
              <Admin />
            </AdminRoute>
          } 
        />

        {/* Catch-all redirect to Home */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}

export default App;