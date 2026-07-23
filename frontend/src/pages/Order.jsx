import React, { useState, useEffect } from "react";
import axios from "axios";
import { 
  Wallet, 
  ArrowUpCircle, 
  History, 
  ShieldCheck, 
  CheckCircle2, 
  Volume2,
  Zap,
  ShoppingBag,
  ArrowLeft
} from "lucide-react";

// Mixed catalog (25 items: Electronics, Branded Clothing & Jewelry $100+)
const ELECTRONIC_PRODUCTS = [
  // --- Electronics ---
  { id: 1, name: "Wireless Noise-Canceling Headphones", price: 120.00, image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&q=80" },
  { id: 2, name: "Smartwatch Series 8 OLED Display", price: 140.00, image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&q=80" },
  { id: 3, name: "Portable Bluetooth Speaker Pro", price: 125.00, image: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=500&q=80" },
  { id: 4, name: "Ultra HD 4K Gaming Camera", price: 180.00, image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=500&q=80" },
  { id: 5, name: "Ergonomic Mechanical Keyboard", price: 110.00, image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=500&q=80" },
  { id: 6, name: "True Wireless Earbuds Pro", price: 130.00, image: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=500&q=80" },
  { id: 7, name: "Smart Fitness Watch Ultra", price: 250.00, image: "https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=500&q=80" },
  { id: 8, name: "Studio Reference Headphones", price: 195.00, image: "https://images.unsplash.com/photo-1583394838336-acd977736f90?w=500&q=80" },
  { id: 9, name: "Foldable Drone with 4K Camera", price: 450.00, image: "https://images.unsplash.com/photo-1507582020474-9a35b7d455d9?w=500&q=80" },

  // --- Branded Clothes ---
  { id: 10, name: "Designer Italian Leather Jacket", price: 350.00, image: "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=500&q=80" },
  { id: 11, name: "Classic Wool Trench Coat", price: 280.00, image: "https://images.unsplash.com/photo-1539533018447-63fcce2678e3?w=500&q=80" },
  { id: 12, name: "Tailored Slim-Fit Tuxedo Blazer", price: 220.00, image: "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=500&q=80" },
  { id: 13, name: "Luxury Cashmere Crewneck Sweater", price: 160.00, image: "https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=500&q=80" },
  { id: 14, name: "Premium Denim Designer Jacket", price: 140.00, image: "https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=500&q=80" },
  { id: 15, name: "Signature Printed Silk Dress", price: 210.00, image: "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=500&q=80" },
  { id: 16, name: "Luxury High-Top Streetwear Sneakers", price: 190.00, image: "https://images.unsplash.com/photo-1552346154-21d32810aba3?w=500&q=80" },
  { id: 17, name: "Handcrafted Suede Ankle Boots", price: 175.00, image: "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=500&q=80" },

  // --- Jewelry ---
  { id: 18, name: "18K Gold Plated Chain Necklace", price: 290.00, image: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=500&q=80" },
  { id: 19, name: "Sterling Silver Diamond Bracelet", price: 340.00, image: "https://images.unsplash.com/photo-1611591475171-8e017688d0eb?w=500&q=80" },
  { id: 20, name: "Classic Pearl Drop Earrings Set", price: 150.00, image: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=500&q=80" },
  { id: 21, name: "Emerald Cut Crystal Solitaire Ring", price: 215.00, image: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=500&q=80" },
  { id: 22, name: "Rose Gold Minimalist Bangle", price: 135.00, image: "https://images.unsplash.com/photo-1602751584552-8ba73aad10e1?w=500&q=80" },
  { id: 23, name: "Luxury Chronograph Diamond Watch", price: 480.00, image: "https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=500&q=80" },
  { id: 24, name: "Sapphire Gemstone Pendant Necklace", price: 260.00, image: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=500&q=80" },
  { id: 25, name: "Platinum Diamond Stud Earrings", price: 310.00, image: "https://images.unsplash.com/photo-1630019852942-f89202989a59?w=500&q=80" }
];

// Booster orders list: 3, 5, 8, 12, 16, 19, 22, 25
const BOOSTER_ORDERS = [3, 5, 8, 12, 16, 19, 22, 25];

export default function Order() {
  const [balance, setBalance] = useState(0);
  const [username, setUsername] = useState("User");
  
  // All 3 platforms unlocked by default
  const [unlockedPlatforms] = useState({
    amazon: true,
    alibaba: true,
    aliexpress: true,
  });

  // Tracking completion counts for booster triggers
  const [platformOrderCounts, setPlatformOrderCounts] = useState({
    amazon: 0,
    alibaba: 0,
    aliexpress: 0
  });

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
    if (!token) return;

    try {
      const res = await axios.get("http://localhost:5000/api/wallet/info", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setBalance(res.data.balance || 0);
      
      const userData = JSON.parse(localStorage.getItem("userData") || "{}");
      if (userData.username) setUsername(userData.username);
    } catch (err) {
      console.error("Failed to load user stats", err);
    }
  };

  const handleOpenPlatform = (platformKey, platformName) => {
    setCurrentPlatform({ key: platformKey, name: platformName });
    setActiveView("products");
    setMessage("");
  };

  const handleSelectProduct = (product) => {
    setSelectedProduct(product);
  };

  // Helper calculation for commission rate
  const getCommissionDetails = (platformKey, productPrice) => {
    const currentCount = (platformOrderCounts[platformKey] || 0) + 1;
    const isBooster = BOOSTER_ORDERS.includes(currentCount);
    const rate = isBooster ? 0.60 : 0.20; // 60% booster vs 20% normal
    const earned = productPrice * rate;

    return { currentCount, isBooster, rate, ratePercent: isBooster ? 60 : 20, earned };
  };

  const handleCompleteOrder = async () => {
    if (!selectedProduct || !currentPlatform) return;

    const { currentCount, isBooster, ratePercent, earned } = getCommissionDetails(currentPlatform.key, selectedProduct.price);

    setIsProcessing(true);

    try {
      await new Promise((resolve) => setTimeout(resolve, 1500));

      setBalance((prev) => prev + earned);
      
      // Increment order count
      setPlatformOrderCounts((prev) => ({
        ...prev,
        [currentPlatform.key]: currentCount
      }));

      setMessage(
        `Order #${currentCount} Completed! Earned $${earned.toFixed(2)} (${ratePercent}% ${isBooster ? "BOOSTER" : "Standard"} Commission).`
      );
      setSelectedProduct(null);

      const token = localStorage.getItem("userToken");
      if (token) {
        await axios.post(
          "http://localhost:5000/api/wallet/deposit",
          { amount: earned, txHash: "COMMISSION_REWARD" },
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
      <div className="container-lg mx-auto" style={{ maxWidth: "520px" }}>
        
        {/* ================= VIEW 1: DASHBOARD ================= */}
        {activeView === "main" && (
          <>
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

            {/* Notification Bar */}
            <div className="p-3 rounded-4 mb-4 d-flex align-items-center gap-2 border border-secondary" style={{ backgroundColor: "#1a2522", color: "#00e676" }}>
              <Volume2 size={18} className="flex-shrink-0" />
              <marquee className="small fw-semibold m-0" scrollamount="4">
                User ***192 completed Amazon order • Booster Orders active on 3rd, 5th, 8th, 12th, 16th, 19th, 22nd, 25th orders!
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
                onClick={() => handleOpenPlatform("amazon", "Amazon")}
                className="card border border-warning rounded-4 p-3 shadow-sm d-flex flex-row align-items-center justify-content-between"
                style={{ backgroundColor: "#1e1e1e", cursor: "pointer" }}
              >
                <div className="d-flex align-items-center gap-3">
                  <div className="p-3 rounded-3 d-flex align-items-center justify-content-center" style={{ backgroundColor: "#ff9900", width: "52px", height: "52px" }}>
                    <b className="text-dark fs-4">a</b>
                  </div>
                  <div>
                    <h6 className="fw-bold mb-0 text-light">Amazon</h6>
                    <span className="text-secondary small">Orders Completed: {platformOrderCounts.amazon}/25</span>
                  </div>
                </div>
                <div className="text-end">
                  <span className="badge bg-dark text-warning border border-warning px-2 py-1 rounded-pill small d-flex align-items-center gap-1 mb-1">
                    <CheckCircle2 size={12} /> ACTIVE
                  </span>
                  <span className="fw-bold text-warning d-block small">20% - 60% Ratio</span>
                </div>
              </div>

              {/* 2. Alibaba Card */}
              <div 
                onClick={() => handleOpenPlatform("alibaba", "Alibaba")}
                className="card border border-warning rounded-4 p-3 shadow-sm d-flex flex-row align-items-center justify-content-between"
                style={{ backgroundColor: "#1e1e1e", cursor: "pointer" }}
              >
                <div className="d-flex align-items-center gap-3">
                  <div className="p-3 rounded-3 d-flex align-items-center justify-content-center" style={{ backgroundColor: "#ff6a00", width: "52px", height: "52px" }}>
                    <b className="text-light fs-4">Al</b>
                  </div>
                  <div>
                    <h6 className="fw-bold mb-0 text-light">Alibaba</h6>
                    <span className="text-secondary small">Orders Completed: {platformOrderCounts.alibaba}/25</span>
                  </div>
                </div>
                <div className="text-end">
                  <span className="badge bg-dark text-warning border border-warning px-2 py-1 rounded-pill small d-flex align-items-center gap-1 mb-1">
                    <CheckCircle2 size={12} /> ACTIVE
                  </span>
                  <span className="fw-bold text-warning d-block small">20% - 60% Ratio</span>
                </div>
              </div>

              {/* 3. AliExpress Card */}
              <div 
                onClick={() => handleOpenPlatform("aliexpress", "AliExpress")}
                className="card border border-warning rounded-4 p-3 shadow-sm d-flex flex-row align-items-center justify-content-between"
                style={{ backgroundColor: "#1e1e1e", cursor: "pointer" }}
              >
                <div className="d-flex align-items-center gap-3">
                  <div className="p-3 rounded-3 d-flex align-items-center justify-content-center" style={{ backgroundColor: "#e62e04", width: "52px", height: "52px" }}>
                    <b className="text-light fs-4">AE</b>
                  </div>
                  <div>
                    <h6 className="fw-bold mb-0 text-light">AliExpress</h6>
                    <span className="text-secondary small">Orders Completed: {platformOrderCounts.aliexpress}/25</span>
                  </div>
                </div>
                <div className="text-end">
                  <span className="badge bg-dark text-warning border border-warning px-2 py-1 rounded-pill small d-flex align-items-center gap-1 mb-1">
                    <CheckCircle2 size={12} /> ACTIVE
                  </span>
                  <span className="fw-bold text-warning d-block small">20% - 60% Ratio</span>
                </div>
              </div>

            </div>
          </>
        )}

        {/* ================= VIEW 2: PRODUCTS PAGE ================= */}
        {activeView === "products" && currentPlatform && (
          <div>
            <div className="d-flex align-items-center justify-content-between mb-4">
              <button 
                onClick={() => setActiveView("main")} 
                className="btn btn-outline-secondary btn-sm text-light d-flex align-items-center gap-1 rounded-pill px-3"
              >
                <ArrowLeft size={16} /> Back
              </button>
              <h5 className="fw-bold text-warning mb-0">{currentPlatform.name} Catalog</h5>
              <span className="badge bg-warning text-dark fw-bold px-3 py-1 rounded-pill">
                {ELECTRONIC_PRODUCTS.length} Items Available
              </span>
            </div>

            <div className="row g-3">
              {ELECTRONIC_PRODUCTS.map((product) => {
                const details = getCommissionDetails(currentPlatform.key, product.price);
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
                        style={{ height: "120px", objectFit: "cover" }}
                      />
                      <div className="card-body p-1 d-flex flex-column justify-content-between">
                        <h6 className="small fw-bold text-light mb-1 text-truncate">{product.name}</h6>
                        <div>
                          <span className="d-block text-warning fw-bold">${product.price.toFixed(2)}</span>
                          <span className={`d-block small ${details.isBooster ? "text-info fw-bold" : "text-success"}`}>
                            +${details.earned.toFixed(2)} ({details.ratePercent}%)
                          </span>
                        </div>
                        <button 
                          onClick={() => handleSelectProduct(product)}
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

        {/* ================= ORDER GRAB MODAL ================= */}
        {selectedProduct && currentPlatform && (() => {
          const details = getCommissionDetails(currentPlatform.key, selectedProduct.price);
          return (
            <div className="modal show d-block" style={{ backgroundColor: "rgba(0,0,0,0.85)" }}>
              <div className="modal-dialog modal-dialog-centered">
                <div className="modal-content bg-dark text-light border border-secondary rounded-4 p-2">
                  
                  <div className="modal-header border-secondary">
                    <h5 className="modal-title text-warning fw-bold d-flex align-items-center gap-2">
                      <ShoppingBag size={20} /> Order #{details.currentCount} Matching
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

                    <div className="p-3 rounded-3 mb-3 border border-secondary" style={{ backgroundColor: "#1e1e1e" }}>
                      <div className="d-flex justify-content-between mb-2">
                        <span className="text-secondary small">Item Price:</span>
                        <span className="fw-bold text-light">${selectedProduct.price.toFixed(2)}</span>
                      </div>
                      <div className="d-flex justify-content-between mb-2">
                        <span className="text-secondary small">
                          Commission ({details.ratePercent}% {details.isBooster ? "BOOSTER" : "Standard"}):
                        </span>
                        <span className={`fw-bold ${details.isBooster ? "text-info" : "text-success"}`}>
                          +${details.earned.toFixed(2)}
                        </span>
                      </div>
                      <hr className="border-secondary my-2" />
                      <div className="d-flex justify-content-between">
                        <span className="fw-bold text-warning">Total Profit Return:</span>
                        <span className="fw-bold text-warning fs-5">
                          +${details.earned.toFixed(2)}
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
          );
        })()}

      </div>
    </div>
  );
}