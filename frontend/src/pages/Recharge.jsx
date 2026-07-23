import React from "react";

export default function Recharge() {
  return (
    <div className="bg-dark text-light min-vh-100 p-4">
      <div className="container-lg">
        <h2 className="fw-bold mb-4">Recharge / TopUp History</h2>
        <div className="p-4 rounded border border-secondary" style={{ backgroundColor: "#1e1e1e" }}>
          <p className="text-secondary mb-0">No recharge records found.</p>
        </div>
      </div>
    </div>
  );
}