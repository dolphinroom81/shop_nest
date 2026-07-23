import React, { useState, useEffect } from "react";
import axios from "axios";
import { 
  Wallet, 
  ArrowUpCircle, 
  History, 
  ShieldCheck, 
  Lock, 
  CheckCircle2, 
  Volume2,
  ShoppingBag,
  ArrowLeft,
  Zap
} from "lucide-react";

// Catalog Products Data
const ELECTRONIC_PRODUCTS = [
  {
    id: 1,
    name: "Wireless Noise-Canceling Headphones",
    price: 100.00,
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&q=80",
  },
  {
    id: 2,
    name: "Smartwatch Series 8 OLED Display",
    price: 140.00,
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&q=80",
  },
  {
    id: 3,
    name: "Portable Bluetooth Speaker Pro",
    price: 125.00,
    image: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=500&q=80",
  },
  {
    id: 4,
    name: "Ultra HD 4K Gaming Camera",
    price: 100.00,
    image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=500&q=80",
  },
  {
    id: 5,
    name: "Ergonomic Mechanical Keyboard",
    price: 110.00,
    image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=500&q=80",
  },
  {
    id: 6,
    name: "True Wireless Earbuds with Case",
    price: 120.00,
    image: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=500&q=80",
  }
];

export default function GrabOrder() {
  const [balance, setBalance] = useState(0);
  const [username, setUsername] = useState("User");

  // Platform unlocked state
  const [unlockedPlatforms, setUnlockedPlatforms] = useState({
    amazon: true,
    alibaba: true,
    aliexpress: true,
  });

  // Views state: 'main' (dashboard) or 'products' (catalog)
  const [activeView, setActiveView] = useState("main"); 
  const [currentPlatform, setCurrentPlatform] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    const token = localStorage.getItem("userToken");
    const userData = JSON.parse(localStorage.getItem("userData") || "{}");
    if (userData.username) setUsername(userData.username);
    if (userData.balance !== undefined) setBalance(userData.balance);

    if (!token) return;

    try {
      const res = await axios.get("http://localhost:5000/api/wallet/info", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.data.balance !== undefined) setBalance(res.data.balance);
    } catch (err) {
      console.error("Failed to load user stats", err);
    }
  };

  // Open platform products without page redirect
  const handleOpenPlatform = (platformKey, platformName, ratio, booster = 0) => {
    if (!unlockedPlatforms[platformKey]) {
      alert(`Complete orders on active platforms first to unlock ${platformName}!`);
      return;
    }

    setCurrentPlatform({ key: platformKey, name: platformName, ratio, booster });
    setActiveView("products");
    setMessage("");
  };

  // Process order execution
  const handleCompleteOrder = async () => {
    if (!selectedProduct || !currentPlatform) return;

    const commissionRate = currentPlatform.ratio / 100;
    const commissionEarned = (selectedProduct.price * commissionRate) + currentPlatform.booster;

    if (balance < selectedProduct.price) {
      alert("Insufficient balance to execute this order!");
      return;
    }

    setIsProcessing(true);

    try {
      // Local state update
      const newBalance = balance + commissionEarned;
      setBalance(newBalance);

      // Unlock next tiers if applicable
      if (currentPlatform.key === "amazon") {
        setUnlockedPlatforms((prev) => ({ ...prev, alibaba: true }));
      } else if (currentPlatform.key === "alibaba") {
        setUnlockedPlatforms((prev) => ({ ...prev, aliexpress: true }));
      }

      // Update LocalStorage
      const stored = localStorage.getItem("userData");
      if (stored) {
        const parsed = JSON.parse(stored);
        parsed.balance = newBalance;
        localStorage.setItem("userData", JSON.stringify(parsed));
      }

      setMessage(`Order Completed! Earned +$${commissionEarned.toFixed(2)} commission.`);
      setSelectedProduct(null);

      // Sync backend
      const token = localStorage.getItem("userToken");
      if (token) {
        await axios.post(
          "http://localhost:5000/api/orders/grab",
          {
            productId: selectedProduct.id,
            price: selectedProduct.price,
            commission: commissionEarned,
          },
          { headers: { Authorization: `Bearer ${token}` } }
        );
      }
    } catch (err) {
      console.error("Failed to complete order", err);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-vh-100 p-3 p-md-4 text-light" style={{ backgroundColor: "#121212" }}>
      <div className="container-lg mx-auto" style={{ maxWidth: "560px" }}>
        
        {/* ================= VIEW 1: MAIN PLATFORM SELECT DASHBOARD ================= */}
        {activeView === "main" && (
          <>
            {/* Header */}
            <div className="d-flex justify-content-between align-items-center mb-3">
              <div>
                <span className="text-secondary small d-block">Welcome back,</span>
                <h4 className="fw-bold mb-0 text-light">{username}</h4>
              </div>
              <span className="badge bg-dark text-warning border border-secondary px-3 py-2 rounded-pill fw-medium">
                VIP Level 1
              </span>
            </div>

            {/* Balance Card */}
            <div className="card border border-secondary rounded-4 p-4 mb-3 shadow-sm" style={{ backgroundColor: "#1e1e1e" }}>
              <span className="text-secondary small fw-medium mb-1 d-block">Available Balance</span>
              <h1 className="fw-bold display-5 mb-4" style={{ color: "#ffe600" }}>
                ${balance.toFixed(2)}
              </h1>

              <div className="d-flex gap-2">
                <button className="btn border-0 fw-bold flex-fill py-2 rounded-3 text-white" style={{ backgroundColor: "#123088" }}>
                  <Wallet size={16} className="me-1" /> Deposit
                </button>
                <button className="btn border-0 fw-bold flex-fill py-2 rounded-3" style={{ backgroundColor: "#2d1a0e", color: "#ff8c00" }}>
                  <ArrowUpCircle size={16} className="me-1" /> Withdraw
                </button>
                <button className="btn border border-secondary fw-bold flex-fill py-2 rounded-3 text-light" style={{ backgroundColor: "#2a2a2a" }}>
                  <History size={16} className="me-1" /> History
                </button>
              </div>
            </div>

            {/* Notification Ticker */}
            <div className="p-3 rounded-4 mb-3 d-flex align-items-center gap-2 border border-secondary" style={{ backgroundColor: "#1a2522", color: "#00e676" }}>
              <Volume2 size={18} className="flex-shrink-0" />
              <marquee className="small fw-semibold m-0" scrollamount="4">
                User ***192 completed Amazon order and earned commission • User ***884 unlocked Alibaba platform!
              </marquee>
            </div>

            {message && (
              <div className="alert alert-success border-0 py-2 small text-center rounded-3 mb-3">
                {message}
              </div>
            )}

            <div className="d-flex align-items-center justify-content-center gap-1 text-secondary small mb-3">
              <ShieldCheck size={16} /> Select Platform to Start Grabbing
            </div>

            {/* Platform Cards List */}
            <div className="d-flex flex-column gap-3">
              
              {/* 1. Amazon Card */}
              <div 
                onClick={() => handleOpenPlatform("amazon", "Amazon", 4)}
                className="card border border-warning rounded-4 p-3 shadow-sm d-flex flex-row align-items-center justify-content-between cursor-pointer"
                style={{ backgroundColor: "#1e1e1e", cursor: "pointer" }}
              >
                <div className="d-flex align-items-center gap-3">
                  <div className="p-3 rounded-3 d-flex align-items-center justify-content-center" style={{ backgroundColor: "#ff9900", width: "52px", height: "52px" }}>
                    <b className="text-dark fs-4">a</b>
                  </div>
                  <div>
                    <h6 className="fw-bold mb-0 text-light">Amazon</h6>
                    <span className="text-secondary small">$20.00 - $499.00</span>
                  </div>
                </div>
                <div className="text-end">
                  <span className="badge bg-dark text-warning border border-warning px-2 py-1 rounded-pill small d-flex align-items-center gap-1 mb-1">
                    <CheckCircle2 size={12} /> ACTIVE
                  </span>
                  <span className="fw-bold text-warning d-block small">4% Ratio</span>
                </div>
              </div>

              {/* 2. Alibaba Card */}
              <div 
                onClick={() => handleOpenPlatform("alibaba", "Alibaba", 8)}
                className={`card border rounded-4 p-3 shadow-sm d-flex flex-row align-items-center justify-content-between ${unlockedPlatforms.alibaba ? "border-warning" : "border-secondary opacity-75"}`}
                style={{ backgroundColor: "#1e1e1e", cursor: "pointer" }}
              >
                <div className="d-flex align-items-center gap-3">
                  <div className="p-3 rounded-3 d-flex align-items-center justify-content-center" style={{ backgroundColor: "#ff6a00", width: "52px", height: "52px" }}>
                    <b className="text-light fs-4">Al</b>
                  </div>
                  <div>
                    <h6 className="fw-bold mb-0 text-light">Alibaba</h6>
                    <span className="text-secondary small">$500.00 - $899.00</span>
                  </div>
                </div>
                <div className="text-end">
                  {unlockedPlatforms.alibaba ? (
                    <span className="badge bg-dark text-warning border border-warning px-2 py-1 rounded-pill small d-flex align-items-center gap-1 mb-1">
                      <CheckCircle2 size={12} /> ACTIVE
                    </span>
                  ) : (
                    <span className="text-secondary small d-flex align-items-center gap-1 mb-1 justify-content-end">
                      <Lock size={12} /> LOCKED
                    </span>
                  )}
                  <span className="fw-bold text-warning d-block small">8% Ratio</span>
                </div>
              </div>

              {/* 3. AliExpress Card */}
              <div 
                onClick={() => handleOpenPlatform("aliexpress", "AliExpress", 12, 5)}
                className={`card border rounded-4 p-3 shadow-sm d-flex flex-row align-items-center justify-content-between ${unlockedPlatforms.aliexpress ? "border-warning" : "border-secondary opacity-75"}`}
                style={{ backgroundColor: "#1e1e1e", cursor: "pointer" }}
              >
                <div className="d-flex align-items-center gap-3">
                  <div className="p-3 rounded-3 d-flex align-items-center justify-content-center" style={{ backgroundColor: "#e62e04", width: "52px", height: "52px" }}>
                    <b className="text-light fs-4">AE</b>
                  </div>
                  <div>
                    <h6 className="fw-bold mb-0 text-light">AliExpress</h6>
                    <span className="text-secondary small">$900.00 - Maximum</span>
                  </div>
                </div>
                <div className="text-end">
                  {unlockedPlatforms.aliexpress ? (
                    <span className="badge bg-dark text-warning border border-warning px-2 py-1 rounded-pill small d-flex align-items-center gap-1 mb-1">
                      <CheckCircle2 size={12} /> ACTIVE
                    </span>
                  ) : (
                    <span className="text-secondary small d-flex align-items-center gap-1 mb-1 justify-content-end">
                      <Lock size={12} /> LOCKED
                    </span>
                  )}
                  <span className="fw-bold text-warning d-block small">12% + Booster</span>
                </div>
              </div>

            </div>
          </>
        )}

        {/* ================= VIEW 2: PRODUCT CATALOG (INLINE WITHOUT REDIRECT) ================= */}
        {activeView === "products" && currentPlatform && (
          <div>
            {/* Navigation Bar */}
            <div className="d-flex align-items-center justify-content-between mb-4">
              <button 
                onClick={() => setActiveView("main")} 
                className="btn btn-outline-secondary btn-sm text-light d-flex align-items-center gap-1 rounded-pill px-3"
              >
                <ArrowLeft size={16} /> Back
              </button>
              <h5 className="fw-bold text-warning mb-0">{currentPlatform.name} Catalog</h5>
              <span className="badge bg-warning text-dark fw-bold px-3 py-2 rounded-pill">
                {currentPlatform.ratio}% Commission
              </span>
            </div>

            {/* Product Grid */}
            <div className="row g-3">
              {ELECTRONIC_PRODUCTS.map((product) => {
                const comm = (product.price * (currentPlatform.ratio / 100)) + currentPlatform.booster;
                return (
                  <div key={product.id} className="col-6">
                    <div 
                      className="card border border-secondary rounded-4 p-2 h-100 shadow-sm" 
                      style={{ backgroundColor: "#1e1e1e" }}
                    >
                      <img 
                        src={product.image} 
                        alt={product.name} 
                        className="card-img-top rounded-3 mb-2"
                        style={{ height: "130px", objectFit: "cover" }}
                      />
                      <div className="card-body p-1 d-flex flex-column justify-content-between">
                        <h6 className="small fw-bold text-light mb-1 text-truncate">{product.name}</h6>
                        <div>
                          <span className="d-block text-warning fw-bold">${product.price.toFixed(2)}</span>
                          <span className="d-block text-success small fw-semibold">
                            +${comm.toFixed(2)} Comm.
                          </span>
                        </div>
                        <button 
                          onClick={() => setSelectedProduct(product)}
                          className="btn btn-sm w-100 mt-2 fw-bold" 
                          style={{ backgroundColor: "#ffe600", color: "#121212" }}
                        >
                          Select Item
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ================= ORDER CONFIRMATION MODAL ================= */}
        {selectedProduct && currentPlatform && (
          <div className="modal show d-block" style={{ backgroundColor: "rgba(0,0,0,0.85)", zIndex: 1050 }}>
            <div className="modal-dialog modal-dialog-centered">
              <div className="modal-content bg-dark text-light border border-secondary rounded-4 p-2">
                
                <div className="modal-header border-secondary">
                  <h5 className="modal-title text-warning fw-bold d-flex align-items-center gap-2">
                    <ShoppingBag size={20} /> Order Matching Details
                  </h5>
                  <button 
                    type="button" 
                    className="btn-close btn-close-white" 
                    onClick={() => setSelectedProduct(null)}
                  ></button>
                </div>

                <div className="modal-body">
                  <div className="text-center mb-3">
                    <img 
                      src={selectedProduct.image} 
                      alt={selectedProduct.name} 
                      className="rounded-3 mb-2 border border-secondary"
                      style={{ height: "140px", objectFit: "cover", width: "100%" }}
                    />
                    <h6 className="fw-bold text-light mb-1">{selectedProduct.name}</h6>
                    <span className="text-secondary small">Platform: {currentPlatform.name}</span>
                  </div>

                  {/* Calculations */}
                  <div className="p-3 rounded-3 mb-3 border border-secondary" style={{ backgroundColor: "#1e1e1e" }}>
                    <div className="d-flex justify-content-between mb-2">
                      <span className="text-secondary small">Item Price:</span>
                      <span className="fw-bold text-light">${selectedProduct.price.toFixed(2)}</span>
                    </div>
                    <div className="d-flex justify-content-between mb-2">
                      <span className="text-secondary small">Commission Rate ({currentPlatform.ratio}%):</span>
                      <span className="fw-bold text-success">
                        +${(selectedProduct.price * (currentPlatform.ratio / 100)).toFixed(2)}
                      </span>
                    </div>
                    {currentPlatform.booster > 0 && (
                      <div className="d-flex justify-content-between mb-2">
                        <span className="text-secondary small">Booster Reward:</span>
                        <span className="fw-bold text-info">+${currentPlatform.booster.toFixed(2)}</span>
                      </div>
                    )}
                    <hr className="border-secondary my-2" />
                    <div className="d-flex justify-content-between">
                      <span className="fw-bold text-warning">Total Profit Return:</span>
                      <span className="fw-bold text-warning fs-5">
                        +${((selectedProduct.price * (currentPlatform.ratio / 100)) + currentPlatform.booster).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="modal-footer border-secondary">
                  <button 
                    type="button" 
                    className="btn btn-secondary" 
                    onClick={() => setSelectedProduct(null)}
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={handleCompleteOrder}
                    disabled={isProcessing}
                    className="btn fw-bold px-4 d-flex align-items-center gap-2"
                    style={{ backgroundColor: "#ffe600", color: "#121212" }}
                  >
                    <Zap size={18} fill="#121212" />
                    {isProcessing ? "Grabbing Order..." : "Grab Order Now"}
                  </button>
                </div>

              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}