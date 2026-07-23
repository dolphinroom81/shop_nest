import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { ethers } from "ethers";
import { 
  Bell, 
  MessageSquare, 
  Wallet, 
  CreditCard, 
  Gift, 
  ChevronLeft, 
  ChevronRight,
  ArrowDownCircle,
  ArrowUpCircle,
  Copy,
  Check
} from "lucide-react";

export default function Dashboard() {
  const navigate = useNavigate();

  // --- Dynamic User State ---
  const [userData, setUserData] = useState({
    username: "User",
    phone: "N/A",
    invitationCode: "N/A",
    balance: 0,
  });

  // --- Reap the Benefits State ---
  const [benefits, setBenefits] = useState({
    todaysEarnings: 0.0,
    todaysCommission: 0.0,
    reapBenefits: 0.0,
    profitTreasure: 0.0,
  });

  // --- Modal States ---
  const [showDepositModal, setShowDepositModal] = useState(false);
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);

  // --- Deposit & Withdraw Form States ---
  const [websiteWallet, setWebsiteWallet] = useState("");
  const [depositAmount, setDepositAmount] = useState("");
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [recipientWallet, setRecipientWallet] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [message, setMessage] = useState("");

  // WhatsApp Config
  const whatsappNumber = "+1234567890"; 
  const whatsappMessage = encodeURIComponent("Hello! I need support with my account.");

  // Fetch data on component mount
  useEffect(() => {
    loadUserData();
    fetchWalletInfo();
    fetchBenefitsInfo();
  }, []);

  const loadUserData = () => {
    const stored = localStorage.getItem("userData");
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setUserData((prev) => ({
          ...prev,
          username: parsed.username || parsed.name || "User",
          phone: parsed.phone || parsed.phoneNumber || "N/A",
          invitationCode: parsed.inviteCode || parsed.invitationCode || parsed.referralCode || "N/A",
          balance: parsed.balance !== undefined ? parsed.balance : prev.balance,
        }));
      } catch (err) {
        console.error("Error parsing user data", err);
      }
    }
  };

  const fetchWalletInfo = async () => {
    const token = localStorage.getItem("userToken");
    if (!token) return;

    try {
      const res = await axios.get("http://localhost:5000/api/wallet/info", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.data) {
        setUserData((prev) => ({
          ...prev,
          balance: res.data.balance !== undefined ? res.data.balance : prev.balance,
        }));
        setWebsiteWallet(res.data.websiteWallet || "");
      }
    } catch (err) {
      console.error("Failed to load wallet info", err);
    }
  };

  // Fetch Benefits/Earnings Data
  const fetchBenefitsInfo = async () => {
    // 1. Try loading from localStorage first for instant display
    const storedBenefits = localStorage.getItem("userBenefits");
    if (storedBenefits) {
      try {
        setBenefits(JSON.parse(storedBenefits));
      } catch (e) {
        console.error("Error parsing local benefits data", e);
      }
    }

    // 2. Load fresh statistics from backend API
    const token = localStorage.getItem("userToken");
    if (!token) return;

    try {
      const res = await axios.get("http://localhost:5000/api/dashboard/benefits", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.data) {
        const fetchedData = {
          todaysEarnings: res.data.todaysEarnings || 0,
          todaysCommission: res.data.todaysCommission || 0,
          reapBenefits: res.data.reapBenefits || 0,
          profitTreasure: res.data.profitTreasure || 0,
        };
        setBenefits(fetchedData);
        localStorage.setItem("userBenefits", JSON.stringify(fetchedData));
      }
    } catch (err) {
      console.error("Failed to fetch benefit stats", err);
    }
  };

  // --- Action Handlers ---
  const handleMessageClick = () => {
    window.open(`https://wa.me/${whatsappNumber}?text=${whatsappMessage}`, "_blank");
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
        fetchBenefitsInfo(); // Refresh stats on deposit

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

  const handleWithdraw = async (e) => {
    e.preventDefault();
    setMessage("");
    const token = localStorage.getItem("userToken");

    try {
      setLoading(true);
      const res = await axios.post(
        "http://localhost:5000/api/wallet/withdraw",
        { amount: withdrawAmount, recipientWallet },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMessage(res.data.message);
      setWithdrawAmount("");
      setRecipientWallet("");
      fetchWalletInfo();

      setTimeout(() => {
        setShowWithdrawModal(false);
        setMessage("");
      }, 2000);
    } catch (err) {
      setMessage(err.response?.data?.message || "Withdrawal failed");
    } finally {
      setLoading(false);
    }
  };

  const userInitial = userData.username ? userData.username.charAt(0).toUpperCase() : "U";

  return (
    <div className="bg-dark text-light min-vh-100 font-sans pb-5" style={{ backgroundColor: "#121212" }}>
      {/* Main Content Container */}
      <main className="container-lg py-4 d-flex flex-column gap-3">
        
        {/* Top Section */}
        <div className="row g-3">
          
          {/* Banner Slider */}
          <div className="col-12 col-md-6">
            <div className="position-relative rounded overflow-hidden shadow-sm d-flex align-items-center border border-secondary" style={{ minHeight: "220px", height: "100%", backgroundColor: "#1e1e1e" }}>
              <img 
                src="https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=800&q=80" 
                alt="Banner" 
                className="w-100 h-100 position-absolute top-0 start-0 opacity-50"
                style={{ objectFit: "cover" }}
              />
              <div className="position-relative z-1 ms-4 text-white text-uppercase fw-bold fs-3 lh-sm">
                uise siendo<br />
                <span className="text-warning">uise: 10/10</span>
              </div>
              
              <button className="btn btn-sm btn-dark position-absolute start-0 ms-2 z-1 rounded-circle p-1 border-secondary">
                <ChevronLeft size={16} />
              </button>
              <button className="btn btn-sm btn-dark position-absolute end-0 me-2 z-1 rounded-circle p-1 border-secondary">
                <ChevronRight size={16} />
              </button>
              
              <div className="position-absolute bottom-0 start-50 translate-middle-x mb-2 z-1 d-flex gap-1">
                <span className="rounded-circle bg-primary" style={{ width: "10px", height: "10px" }}></span>
                <span className="rounded-circle bg-secondary" style={{ width: "8px", height: "8px" }}></span>
                <span className="rounded-circle bg-secondary" style={{ width: "8px", height: "8px" }}></span>
                <span className="rounded-circle bg-secondary" style={{ width: "8px", height: "8px" }}></span>
              </div>
            </div>
          </div>

          {/* Action Buttons Grid */}
          <div className="col-12 col-md-3">
            <div className="p-3 rounded shadow-sm h-100 border border-secondary" style={{ backgroundColor: "#1e1e1e" }}>
              <div className="row g-3 text-center">
                
                {/* 1. Message Option */}
                <div 
                  className="col-6 d-flex flex-column align-items-center" 
                  onClick={handleMessageClick}
                  style={{ cursor: "pointer" }}
                >
                  <div className="rounded-circle text-white d-flex align-items-center justify-content-center shadow-sm mb-2" style={{ width: "50px", height: "50px", backgroundColor: "#2a3b80" }}>
                    <MessageSquare size={22} />
                  </div>
                  <span className="small font-weight-medium text-light">Message</span>
                </div>

                {/* 2. Top-up Option */}
                <div 
                  className="col-6 d-flex flex-column align-items-center" 
                  onClick={() => setShowDepositModal(true)}
                  style={{ cursor: "pointer" }}
                >
                  <div className="rounded-circle text-white d-flex align-items-center justify-content-center shadow-sm mb-2" style={{ width: "50px", height: "50px", backgroundColor: "#2a3b80" }}>
                    <Wallet size={22} />
                  </div>
                  <span className="small font-weight-medium text-light">Top-up</span>
                </div>

                {/* 3. Withdrawal Option */}
                <div 
                  className="col-6 d-flex flex-column align-items-center" 
                  onClick={() => setShowWithdrawModal(true)}
                  style={{ cursor: "pointer" }}
                >
                  <div className="rounded-circle text-white d-flex align-items-center justify-content-center shadow-sm mb-2" style={{ width: "50px", height: "50px", backgroundColor: "#2a3b80" }}>
                    <CreditCard size={22} />
                  </div>
                  <span className="small font-weight-medium text-light">Withdrawal</span>
                </div>

                {/* 4. Invite Option */}
                <div 
                  className="col-6 d-flex flex-column align-items-center" 
                  onClick={() => navigate("/invite")}
                  style={{ cursor: "pointer" }}
                >
                  <div className="rounded-circle text-white d-flex align-items-center justify-content-center shadow-sm mb-2" style={{ width: "50px", height: "50px", backgroundColor: "#2a3b80" }}>
                    <Gift size={22} />
                  </div>
                  <span className="small font-weight-medium text-light">Invite</span>
                </div>

              </div>
            </div>
          </div>

          {/* Profile Stats */}
          <div className="col-12 col-md-3">
            <div className="p-3 rounded shadow-sm h-100 d-flex flex-column justify-content-between border border-secondary" style={{ backgroundColor: "#1e1e1e" }}>
              <div className="text-center">
                <div className="rounded-circle text-white d-inline-flex align-items-center justify-content-center fw-bold fs-4 mb-1 shadow-sm" style={{ width: "60px", height: "60px", backgroundColor: "#2a3b80" }}>
                  {userInitial}
                </div>
                <div className="small fw-bold text-light">{userData.username}</div>
              </div>

              <div className="small text-secondary mt-3">
                <div className="d-flex justify-content-between border-bottom border-secondary pb-1 mb-1 text-light">
                  <span className="text-secondary">Balance</span>
                  <span className="fw-bold text-info">${Number(userData.balance).toFixed(2)}</span>
                </div>
                <div className="d-flex justify-content-between border-bottom border-secondary pb-1 mb-1 text-light">
                  <span className="text-secondary">Phone</span>
                  <span>{userData.phone}</span>
                </div>
                <div className="d-flex justify-content-between text-light">
                  <span className="text-secondary">Invitation code</span>
                  <span>{userData.invitationCode}</span>
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* Announcement Bar */}
        <div className="p-3 rounded shadow-sm d-flex align-items-center gap-2 small text-light border border-secondary" style={{ backgroundColor: "#1e1e1e" }}>
          <Bell className="text-info" size={18} />
          <span>Welcome to ShopNest Shopping Center</span>
        </div>

        {/* --- REAP THE BENEFITS SECTION (FULLY DYNAMIC) --- */}
        <div className="p-4 rounded shadow-sm border border-secondary" style={{ backgroundColor: "#1e1e1e" }}>
          <div className="border-start border-4 border-info ps-2 mb-3">
            <h5 className="fw-bold mb-0 text-light">Reap the Benefits</h5>
          </div>

          <div className="row text-center g-3">
            <div className="col-6 col-md-3 border-end border-secondary">
              <div className="fs-2 fw-bold text-light">
                {Number(benefits.todaysEarnings) % 1 === 0 ? benefits.todaysEarnings : Number(benefits.todaysEarnings).toFixed(2)}
              </div>
              <div className="text-secondary small">Today's Earnings</div>
            </div>
            
            <div className="col-6 col-md-3 border-end border-secondary">
              <div className="fs-2 fw-bold text-light">
                {Number(benefits.todaysCommission) % 1 === 0 ? benefits.todaysCommission : Number(benefits.todaysCommission).toFixed(2)}
              </div>
              <div className="text-secondary small">Today's Commission</div>
            </div>
            
            <div className="col-6 col-md-3 border-end border-secondary">
              <div className="fs-2 fw-bold text-light">
                {Number(benefits.reapBenefits) % 1 === 0 ? benefits.reapBenefits : Number(benefits.reapBenefits).toFixed(2)}
              </div>
              <div className="text-secondary small">Reap Benefits</div>
            </div>

            <div className="col-6 col-md-3">
              <div className="fs-2 fw-bold text-light">
                {Number(benefits.profitTreasure) % 1 === 0 ? benefits.profitTreasure : Number(benefits.profitTreasure).toFixed(2)}
              </div>
              <div className="text-secondary small">Profit Treasure</div>
            </div>
          </div>
        </div>

      </main>

      {/* --- DEPOSIT / TOP-UP MODAL --- */}
      {showDepositModal && (
        <div className="modal show d-block" style={{ backgroundColor: "rgba(0,0,0,0.8)", zIndex: 1050 }}>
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
                    <ArrowDownCircle size={18} />
                    {loading ? "Processing Wallet..." : "Pay via Crypto Wallet"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* --- WITHDRAWAL MODAL --- */}
      {showWithdrawModal && (
        <div className="modal show d-block" style={{ backgroundColor: "rgba(0,0,0,0.8)", zIndex: 1050 }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content bg-dark text-light border border-secondary">
              <div className="modal-header border-secondary">
                <h5 className="modal-title text-warning fw-bold">Withdraw Crypto</h5>
                <button type="button" className="btn-close btn-close-white" onClick={() => setShowWithdrawModal(false)}></button>
              </div>
              <form onSubmit={handleWithdraw}>
                <div className="modal-body">
                  {message && <div className="alert alert-info py-2 small">{message}</div>}

                  <div className="mb-3">
                    <label className="text-secondary small mb-1">Your Destination Wallet Address</label>
                    <input
                      type="text"
                      className="form-control bg-dark text-light border-secondary"
                      placeholder="e.g. 0xYourRecipientAddress..."
                      value={recipientWallet}
                      onChange={(e) => setRecipientWallet(e.target.value)}
                      required
                    />
                  </div>

                  <div className="mb-3">
                    <label className="text-secondary small mb-1">Amount ($)</label>
                    <input
                      type="number"
                      step="any"
                      className="form-control bg-dark text-light border-secondary"
                      placeholder="e.g. 50"
                      value={withdrawAmount}
                      onChange={(e) => setWithdrawAmount(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <div className="modal-footer border-secondary">
                  <button type="button" className="btn btn-secondary" onClick={() => setShowWithdrawModal(false)}>Cancel</button>
                  <button type="submit" disabled={loading} className="btn btn-danger fw-bold d-flex align-items-center gap-2">
                    <ArrowUpCircle size={18} />
                    {loading ? "Submitting..." : "Submit Withdrawal"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}