import React, { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import { ethers } from "ethers";
import { 
  Wallet, 
  ArrowDownCircle, 
  LogOut, 
  Copy, 
  Check, 
  ShieldAlert,
  Headphones,
  X,
  Send
} from "lucide-react";

export default function Navbar() {
  const [balance, setBalance] = useState(0);
  const [websiteWallet, setWebsiteWallet] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);

  // Modal & Chat States
  const [showDepositModal, setShowDepositModal] = useState(false);
  const [showChatBox, setShowChatBox] = useState(false); // Controls Admin Chat Box
  const [messages, setMessages] = useState([
    { sender: "admin", text: "Hello! How can I assist you today?" }
  ]);
  const [inputMessage, setInputMessage] = useState("");

  const [depositAmount, setDepositAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [message, setMessage] = useState("");

  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    checkAdminStatus();
    fetchWalletInfo();
  }, [location]);

  const checkAdminStatus = () => {
    const rawUserData = localStorage.getItem("userData");
    if (rawUserData) {
      try {
        const userData = JSON.parse(rawUserData);
        setIsAdmin(Boolean(userData?.isAdmin));
      } catch (err) {
        setIsAdmin(false);
      }
    } else {
      setIsAdmin(false);
    }
  };

  const fetchWalletInfo = async () => {
    const token = localStorage.getItem("userToken");
    if (!token) return;

    try {
      const res = await axios.get("http://localhost:5000/api/wallet/info", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setBalance(res.data.balance || 0);
      setWebsiteWallet(res.data.websiteWallet || "");
    } catch (err) {
      console.error("Failed to load wallet info", err);
    }
  };

  const handleCopyWallet = () => {
    navigator.clipboard.writeText(websiteWallet);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleWeb3Deposit = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!depositAmount || Number(depositAmount) <= 0) {
      setMessage("Please enter a valid deposit amount.");
      return;
    }

    if (!window.ethereum) {
      setMessage("MetaMask or Web3 wallet is not installed in your browser!");
      return;
    }

    try {
      setLoading(true);
      
      const provider = new ethers.BrowserProvider(window.ethereum);
      await provider.send("eth_requestAccounts", []);
      const signer = await provider.getSigner();

      const tx = await signer.sendTransaction({
        to: websiteWallet,
        value: ethers.parseEther(depositAmount.toString()),
      });

      setMessage("Transaction sent! Waiting for blockchain confirmation...");

      const receipt = await tx.wait();

      if (receipt.status === 1) {
        const token = localStorage.getItem("userToken");
        await axios.post(
          "http://localhost:5000/api/wallet/deposit",
          {
            amount: Number(depositAmount),
            txHash: receipt.hash,
            senderWallet: signer.address,
          },
          { headers: { Authorization: `Bearer ${token}` } }
        );

        setMessage("Deposit confirmed! Balance updated.");
        setDepositAmount("");
        fetchWalletInfo();

        setTimeout(() => {
          setShowDepositModal(false);
          setMessage("");
        }, 2000);
      }
    } catch (err) {
      console.error("Web3 Deposit Error:", err);
      setMessage(err.message || "Transaction rejected or failed.");
    } finally {
      setLoading(false);
    }
  };

  // Handle User Sending Chat Message
  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!inputMessage.trim()) return;

    // Add user message
    const newMsg = { sender: "user", text: inputMessage };
    setMessages((prev) => [...prev, newMsg]);
    setInputMessage("");

    // Simulate Admin auto-reply (or hook this up to your socket/backend API)
    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        { sender: "admin", text: "Thank you for reaching out. An admin will respond shortly!" }
      ]);
    }, 1000);
  };

  const handleLogout = () => {
    localStorage.removeItem("userToken");
    localStorage.removeItem("userData");
    setIsAdmin(false);
    navigate("/login");
  };

  const isToken = Boolean(localStorage.getItem("userToken"));

  return (
    <>
      <nav className="navbar navbar-expand-lg px-3" style={{ backgroundColor: "#ffe600" }}>
        <div className="container-fluid d-flex align-items-center justify-content-between">
          
          {/* Brand & Navigation Links */}
          <div className="d-flex align-items-center gap-4">
            <Link to="/" className="navbar-brand fw-bold fs-4 text-primary m-0">
              shop<span className="badge bg-primary fs-6 ms-1">NEST</span>
            </Link>
            
            {isToken && (
              <div className="d-flex align-items-center gap-3 fw-bold">
                <Link to="/" className="text-dark text-decoration-none">Home</Link>
                <Link to="/order" className="text-dark text-decoration-none">Order</Link>
                <Link to="/grab-order" className="text-dark text-decoration-none">Grab Order</Link>
                <Link to="/invite" className="text-dark text-decoration-none">Invite</Link>
                <Link to="/account" className="text-dark text-decoration-none">Account</Link>

                {/* ADMIN LINK */}
                {isAdmin && (
                  <Link
                    to="/admin"
                    className="badge bg-danger text-light fs-6 text-decoration-none py-1 px-3 rounded-pill d-flex align-items-center gap-1 shadow-sm"
                  >
                    <ShieldAlert size={15} /> Admin
                  </Link>
                )}
              </div>
            )}
          </div>

          {/* Action Buttons & Balance */}
          {isToken && (
            <div className="d-flex align-items-center gap-2">
              <div className="bg-dark text-warning px-3 py-1 rounded-pill fw-bold d-flex align-items-center gap-2 me-2">
                <Wallet size={18} />
                <span>${balance.toFixed(2)}</span>
              </div>

              <button
                onClick={() => setShowDepositModal(true)}
                className="btn btn-sm text-white fw-bold d-flex align-items-center gap-1"
                style={{ backgroundColor: "#123088" }}
              >
                <ArrowDownCircle size={16} /> Deposit
              </button>

              {/* CONTACT BUTTON - OPENS DIRECT ADMIN CHAT WINDOW */}
              <button
                onClick={() => setShowChatBox(true)}
                className="btn btn-sm btn-dark fw-bold ms-2 d-flex align-items-center gap-1"
                title="Contact Admin"
              >
                <Headphones size={16} /> Contact
              </button>

              {/* LOGOUT BUTTON */}
              <button
                onClick={handleLogout}
                className="btn btn-sm btn-outline-danger fw-bold ms-1 d-flex align-items-center"
                title="Logout"
              >
                <LogOut size={16} />
              </button>
            </div>
          )}
        </div>
      </nav>

      {/* --- FLOATING LIVE CHAT WITH ADMIN --- */}
      {showChatBox && (
        <div 
          className="position-fixed bottom-0 end-0 m-3 card shadow-lg border-0 rounded-4 overflow-hidden" 
          style={{ width: "350px", height: "450px", zIndex: 2000, backgroundColor: "#1e1e1e" }}
        >
          {/* Chat Header */}
          <div className="p-3 bg-dark text-warning border-bottom border-secondary d-flex justify-content-between align-items-center">
            <div className="d-flex align-items-center gap-2">
              <Headphones size={20} />
              <h6 className="fw-bold mb-0 text-light">Admin Support Chat</h6>
            </div>
            <button 
              className="btn btn-sm text-light p-0 border-0" 
              onClick={() => setShowChatBox(false)}
            >
              <X size={20} />
            </button>
          </div>

          {/* Messages Body */}
          <div className="p-3 flex-grow-1 overflow-auto d-flex flex-column gap-2" style={{ height: "320px" }}>
            {messages.map((msg, index) => (
              <div 
                key={index} 
                className={`p-2 px-3 rounded-3 small max-w-75 ${
                  msg.sender === "user" 
                    ? "bg-warning text-dark align-self-end fw-medium" 
                    : "bg-secondary text-light align-self-start"
                }`}
                style={{ maxWidth: "80%" }}
              >
                {msg.text}
              </div>
            ))}
          </div>

          {/* Input Footer */}
          <form onSubmit={handleSendMessage} className="p-2 bg-dark border-top border-secondary d-flex gap-2">
            <input 
              type="text" 
              className="form-control form-control-sm bg-secondary text-light border-0" 
              placeholder="Type message to admin..." 
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
            />
            <button type="submit" className="btn btn-sm btn-warning d-flex align-items-center justify-content-center px-3">
              <Send size={14} />
            </button>
          </form>
        </div>
      )}

      {/* --- DEPOSIT MODAL --- */}
      {showDepositModal && (
        <div className="modal show d-block" style={{ backgroundColor: "rgba(0,0,0,0.8)" }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content bg-dark text-light border border-secondary">
              <div className="modal-header border-secondary">
                <h5 className="modal-title text-warning fw-bold">Deposit Crypto via Wallet</h5>
                <button type="button" className="btn-close btn-close-white" onClick={() => setShowDepositModal(false)}></button>
              </div>
              <form onSubmit={handleWeb3Deposit}>
                <div className="modal-body">
                  {message && <div className="alert alert-info py-2 small">{message}</div>}

                  <label className="text-secondary small mb-1">Target Website Wallet Address:</label>
                  <div className="input-group mb-3">
                    <input type="text" className="form-control bg-secondary text-light border-0 small" value={websiteWallet} readOnly />
                    <button type="button" className="btn btn-primary" onClick={handleCopyWallet}>
                      {copied ? <Check size={16} /> : <Copy size={16} />}
                    </button>
                  </div>

                  <div className="mb-3">
                    <label className="text-secondary small mb-1">Enter Deposit Amount (ETH / Crypto)</label>
                    <input
                      type="number"
                      step="any"
                      className="form-control bg-dark text-light border-secondary"
                      placeholder="e.g. 0.05"
                      value={depositAmount}
                      onChange={(e) => setDepositAmount(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <div className="modal-footer border-secondary">
                  <button type="button" className="btn btn-secondary" onClick={() => setShowDepositModal(false)}>Cancel</button>
                  <button type="submit" disabled={loading} className="btn btn-warning fw-bold d-flex align-items-center gap-2">
                    <Wallet size={18} />
                    {loading ? "Processing Wallet..." : "Pay via Crypto Wallet"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
}