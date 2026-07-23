import React from "react";

export default function WithdrawalHistory() {
  return (
    <div className="bg-dark text-light min-vh-100 p-4">
      <div className="container-lg">
        <h2 className="fw-bold mb-4">Withdrawal History</h2>
        <div className="p-4 rounded border border-secondary" style={{ backgroundColor: "#1e1e1e" }}>
          <p className="text-secondary mb-0">No withdrawal history available.</p>
        </div>
      </div>
    </div>
  );
}