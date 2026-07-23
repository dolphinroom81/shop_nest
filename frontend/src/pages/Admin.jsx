import React, { useState, useEffect } from "react";
import axios from "axios";
import { 
  Users, 
  ShoppingBag, 
  PlusCircle, 
  MinusCircle, 
  Clock, 
  CheckCircle, 
  XCircle, 
  Search 
} from "lucide-react";

export default function Admin() {
  const [activeTab, setActiveTab] = useState("users"); // 'users' or 'orders'
  const [users, setUsers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");

  // Modal / Form States
  const [selectedUser, setSelectedUser] = useState(null);
  const [balanceAction, setBalanceAction] = useState("CREDIT");
  const [amount, setAmount] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    const token = localStorage.getItem("userToken");
    if (!token) return;

    setLoading(true);
    try {
      if (activeTab === "users") {
        const res = await axios.get("http://localhost:5000/api/admin/users", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setUsers(res.data);
      } else {
        const res = await axios.get("http://localhost:5000/api/admin/orders", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setOrders(res.data);
      }
    } catch (err) {
      console.error("Failed to fetch admin data", err);
    } finally {
      setLoading(false);
    }
  };

  // Handle Credit or Debit Submission
  const handleBalanceSubmit = async (e) => {
    e.preventDefault();
    if (!selectedUser || !amount) return;

    const token = localStorage.getItem("userToken");
    try {
      const res = await axios.post(
        "http://localhost:5000/api/admin/update-balance",
        {
          userId: selectedUser._id,
          action: balanceAction,
          amount: Number(amount),
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setMessage(res.data.message);
      setAmount("");
      setSelectedUser(null);
      fetchData();
      setTimeout(() => setMessage(""), 3000);
    } catch (err) {
      setMessage(err.response?.data?.message || "Failed to update balance");
    }
  };

  // Handle Order Status Update (Complete / Cancel / Waiting)
  const handleStatusUpdate = async (transactionId, newStatus) => {
    const token = localStorage.getItem("userToken");
    try {
      await axios.put(
        "http://localhost:5000/api/admin/update-order-status",
        { transactionId, status: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      fetchData();
    } catch (err) {
      console.error("Failed to update status", err);
    }
  };

  // Search Filter
  const filteredUsers = users.filter(
    (u) =>
      u.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.phone.includes(searchTerm)
  );

  return (
    <div className="min-vh-100 p-3 p-md-4 text-light" style={{ backgroundColor: "#121212" }}>
      <div className="container-lg mx-auto" style={{ maxWidth: "1000px" }}>
        
        {/* Admin Header */}
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h2 className="fw-bold text-warning mb-0">Admin Management Panel</h2>
          <span className="badge bg-danger fs-6 px-3 py-2 rounded-pill">Admin Privileges</span>
        </div>

        {message && (
          <div className="alert alert-info border-secondary py-2 small rounded-3 mb-3">
            {message}
          </div>
        )}

        {/* Tab Navigation Controls */}
        <div className="d-flex gap-2 mb-4">
          <button
            onClick={() => setActiveTab("users")}
            className={`btn fw-bold d-flex align-items-center gap-2 rounded-3 px-4 py-2 ${
              activeTab === "users" ? "btn-warning text-dark" : "btn-dark text-secondary border-secondary"
            }`}
          >
            <Users size={18} /> User Accounts
          </button>

          <button
            onClick={() => setActiveTab("orders")}
            className={`btn fw-bold d-flex align-items-center gap-2 rounded-3 px-4 py-2 ${
              activeTab === "orders" ? "btn-warning text-dark" : "btn-dark text-secondary border-secondary"
            }`}
          >
            <ShoppingBag size={18} /> Order Management
          </button>
        </div>

        {/* ================= USER MANAGEMENT TAB ================= */}
        {activeTab === "users" && (
          <div>
            <div className="mb-3 input-group">
              <span className="input-group-text bg-dark border-secondary text-secondary">
                <Search size={18} />
              </span>
              <input
                type="text"
                className="form-control bg-dark text-light border-secondary"
                placeholder="Search by username or phone..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <div className="card border-secondary rounded-4 overflow-hidden" style={{ backgroundColor: "#1e1e1e" }}>
              <div className="table-responsive">
                <table className="table table-dark table-striped align-middle mb-0">
                  <thead>
                    <tr className="text-secondary small">
                      <th>User</th>
                      <th>Phone</th>
                      <th>Code</th>
                      <th>Balance</th>
                      <th className="text-end">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map((user) => (
                      <tr key={user._id}>
                        <td className="fw-bold text-info">{user.username}</td>
                        <td>{user.phone}</td>
                        <td><span className="badge bg-secondary">{user.invitationCode || "N/A"}</span></td>
                        <td className="fw-bold text-warning">${user.balance.toFixed(2)}</td>
                        <td className="text-end">
                          <button
                            onClick={() => {
                              setSelectedUser(user);
                              setBalanceAction("CREDIT");
                            }}
                            className="btn btn-sm btn-success me-2 fw-bold"
                          >
                            <PlusCircle size={14} className="me-1" /> Credit
                          </button>
                          <button
                            onClick={() => {
                              setSelectedUser(user);
                              setBalanceAction("DEBIT");
                            }}
                            className="btn btn-sm btn-danger fw-bold"
                          >
                            <MinusCircle size={14} className="me-1" /> Debit
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ================= ORDER MANAGEMENT TAB ================= */}
        {activeTab === "orders" && (
          <div className="card border-secondary rounded-4 overflow-hidden" style={{ backgroundColor: "#1e1e1e" }}>
            <div className="table-responsive">
              <table className="table table-dark table-striped align-middle mb-0">
                <thead>
                  <tr className="text-secondary small">
                    <th>User</th>
                    <th>Type</th>
                    <th>Amount</th>
                    <th>Wallet Address</th>
                    <th>Status</th>
                    <th className="text-end">Update Status</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="text-center text-secondary py-4">No order requests found.</td>
                    </tr>
                  ) : (
                    orders.map((order) => (
                      <tr key={order._id}>
                        <td className="fw-bold text-light">{order.user?.username || "Unknown"}</td>
                        <td>
                          <span className={`badge ${order.type === 'DEPOSIT' ? 'bg-success' : 'bg-danger'}`}>
                            {order.type}
                          </span>
                        </td>
                        <td className="fw-bold text-warning">${order.amount.toFixed(2)}</td>
                        <td className="small text-secondary">{order.walletAddress}</td>
                        <td>
                          {order.status === "COMPLETED" && <span className="badge bg-success"><CheckCircle size={12} /> Complete</span>}
                          {order.status === "REJECTED" && <span className="badge bg-danger"><XCircle size={12} /> Cancelled</span>}
                          {order.status === "PENDING" && <span className="badge bg-warning text-dark"><Clock size={12} /> Waiting</span>}
                        </td>
                        <td className="text-end">
                          <div className="btn-group btn-group-sm">
                            <button
                              onClick={() => handleStatusUpdate(order._id, "COMPLETED")}
                              className="btn btn-outline-success"
                            >
                              Complete
                            </button>
                            <button
                              onClick={() => handleStatusUpdate(order._id, "PENDING")}
                              className="btn btn-outline-warning"
                            >
                              Waiting
                            </button>
                            <button
                              onClick={() => handleStatusUpdate(order._id, "REJECTED")}
                              className="btn btn-outline-danger"
                            >
                              Cancel
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ================= CREDIT / DEBIT MODAL ================= */}
        {selectedUser && (
          <div className="modal show d-block" style={{ backgroundColor: "rgba(0,0,0,0.85)" }}>
            <div className="modal-dialog modal-dialog-centered">
              <div className="modal-content bg-dark text-light border border-secondary rounded-4 p-2">
                <div className="modal-header border-secondary">
                  <h5 className="modal-title text-warning fw-bold">
                    {balanceAction === "CREDIT" ? "Credit Balance" : "Debit Balance"} - {selectedUser.username}
                  </h5>
                  <button
                    type="button"
                    className="btn-close btn-close-white"
                    onClick={() => setSelectedUser(null)}
                  ></button>
                </div>
                <form onSubmit={handleBalanceSubmit}>
                  <div className="modal-body">
                    <p className="text-secondary small mb-2">
                      Current Balance: <b className="text-warning">${selectedUser.balance.toFixed(2)}</b>
                    </p>

                    <div className="mb-3">
                      <label className="text-secondary small mb-1">Enter Amount ($)</label>
                      <input
                        type="number"
                        step="any"
                        className="form-control bg-dark text-light border-secondary"
                        placeholder="e.g. 50"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                  <div className="modal-footer border-secondary">
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => setSelectedUser(null)}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className={`btn fw-bold ${balanceAction === "CREDIT" ? "btn-success" : "btn-danger"}`}
                    >
                      Confirm {balanceAction}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}