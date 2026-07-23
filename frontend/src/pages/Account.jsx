import React, { useState, useEffect } from "react";
import axios from "axios";

export default function Account() {
  const [userData, setUserData] = useState({
    username: "User",
    phone: "N/A",
    balance: 0.0,
  });

  useEffect(() => {
    fetchUserProfile();
  }, []);

  const fetchUserProfile = async () => {
    // 1. Get stored data from LocalStorage
    const stored = localStorage.getItem("userData");
    const token = localStorage.getItem("userToken");

    let initialData = { username: "User", phone: "N/A", balance: 0.0 };

    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        initialData = {
          username: parsed.username || "User",
          phone: parsed.phone || parsed.phoneNumber || "N/A",
          balance: parsed.balance !== undefined ? parsed.balance : 0.0,
        };
        setUserData(initialData);
      } catch (e) {
        console.error("Error parsing local user data", e);
      }
    }

    // 2. Fetch fresh balance/profile from backend if token exists
    if (token) {
      try {
        const res = await axios.get("http://localhost:5000/api/wallet/info", {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (res.data) {
          setUserData((prev) => ({
            ...prev,
            balance: res.data.balance !== undefined ? res.data.balance : prev.balance,
            phone: res.data.phone || prev.phone,
            username: res.data.username || prev.username,
          }));
        }
      } catch (err) {
        console.error("Failed to sync latest account details", err);
      }
    }
  };

  // Get first letter of username for avatar initial
  const avatarInitial = userData.username 
    ? userData.username.charAt(0).toUpperCase() 
    : "U";

  return (
    <div className="bg-dark text-light min-vh-100 p-4">
      <div className="container-lg" style={{ maxWidth: "600px" }}>
        <h2 className="fw-bold mb-4">Account Details</h2>
        
        <div className="p-4 rounded-4 border border-secondary" style={{ backgroundColor: "#1e1e1e" }}>
          {/* User Info Header */}
          <div className="d-flex align-items-center gap-3 mb-4">
            <div 
              className="rounded-circle text-white d-flex align-items-center justify-content-center fs-3 fw-bold flex-shrink-0" 
              style={{ width: "60px", height: "60px", backgroundColor: "#2a3b80" }}
            >
              {avatarInitial}
            </div>
            <div>
              <h5 className="mb-0 fw-bold text-light">{userData.username}</h5>
              <small className="text-secondary">Phone: {userData.phone}</small>
            </div>
          </div>

          {/* Account Details Breakdown */}
          <div className="border-top border-secondary pt-3">
            <div className="d-flex justify-content-between align-items-center py-2">
              <span className="text-secondary">Account Balance</span>
              <span className="fw-bold text-info fs-5">
                ${Number(userData.balance).toFixed(2)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}