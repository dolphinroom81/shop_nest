import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { Copy, Check, Users, LogOut } from "lucide-react";

export default function Invite() {
  const [referralData, setReferralData] = useState({
    invitationCode: "",
    totalReferred: 0,
    referralList: [],
    username: "",
  });
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchReferralData();
  }, []);

  const fetchReferralData = async () => {
    const token = localStorage.getItem("userToken");
    if (!token) {
      navigate("/login");
      return;
    }

    try {
      const res = await axios.get("http://localhost:5000/api/auth/referrals", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setReferralData(res.data);
    } catch (err) {
      console.error(err);
      if (err.response?.status === 401) {
        localStorage.removeItem("userToken");
        localStorage.removeItem("userData");
        navigate("/login");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("userToken");
    localStorage.removeItem("userData");
    navigate("/login");
  };

  const inviteCode = referralData.invitationCode || "Loading...";
  const referralLink = `${window.location.origin}/signup?ref=${referralData.invitationCode || ""}`;

  const copyToClipboard = () => {
    if (!referralData.invitationCode) return;
    navigator.clipboard.writeText(referralLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-dark text-light min-vh-100 p-4" style={{ backgroundColor: "#121212" }}>
      <div className="container-lg" style={{ maxWidth: "700px" }}>
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h2 className="fw-bold mb-0" style={{ color: "#ffe600" }}>Invite & Earn</h2>
            {referralData.username && (
              <span className="text-secondary small">Logged in as: <b className="text-info">{referralData.username}</b></span>
            )}
          </div>
          <button onClick={handleLogout} className="btn btn-outline-danger btn-sm d-flex align-items-center gap-1">
            <LogOut size={16} /> Logout
          </button>
        </div>

        {loading ? (
          <div className="text-center text-secondary py-5">Loading invitation details...</div>
        ) : (
          <>
            {/* Invite Code & Link Section */}
            <div className="p-4 rounded border border-secondary mb-4" style={{ backgroundColor: "#1e1e1e" }}>
              <div className="mb-3">
                <label className="text-secondary small d-block">Your Invitation Code</label>
                <span className="fs-3 fw-bold text-warning">{inviteCode}</span>
              </div>

              <div className="mb-3">
                <label className="text-secondary small d-block mb-1">Your Referral Link</label>
                <div className="input-group">
                  <input
                    type="text"
                    className="form-control bg-dark text-light border-secondary"
                    value={referralLink}
                    readOnly
                  />
                  <button
                    onClick={copyToClipboard}
                    disabled={!referralData.invitationCode}
                    className="btn fw-bold d-flex align-items-center gap-1"
                    style={{ backgroundColor: "#123088", color: "#fff" }}
                  >
                    {copied ? <Check size={18} /> : <Copy size={18} />}
                    {copied ? "Copied!" : "Copy Link"}
                  </button>
                </div>
              </div>
            </div>

            {/* Total Referrals Stats */}
            <div className="p-4 rounded border border-secondary mb-4" style={{ backgroundColor: "#1e1e1e" }}>
              <div className="d-flex align-items-center gap-3">
                <div className="p-3 rounded-circle text-white" style={{ backgroundColor: "#123088" }}>
                  <Users size={28} />
                </div>
                <div>
                  <h6 className="text-secondary mb-0">Total Invited Users</h6>
                  <h3 className="fw-bold text-light mb-0">{referralData.totalReferred}</h3>
                </div>
              </div>
            </div>

            {/* List of Referred Users */}
            <div className="p-4 rounded border border-secondary" style={{ backgroundColor: "#1e1e1e" }}>
              <h5 className="fw-bold mb-3 text-warning">Referred Users List</h5>
              {referralData.referralList.length === 0 ? (
                <p className="text-secondary mb-0">You haven't referred anyone yet. Share your link to start!</p>
              ) : (
                <div className="table-responsive">
                  <table className="table table-dark table-striped align-middle mb-0">
                    <thead>
                      <tr className="text-secondary small">
                        <th>#</th>
                        <th>Username</th>
                        <th>Phone</th>
                        <th>Joined Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {referralData.referralList.map((user, idx) => (
                        <tr key={user._id}>
                          <td>{idx + 1}</td>
                          <td className="fw-medium text-info">{user.username}</td>
                          <td>{user.phone}</td>
                          <td className="small text-secondary">{new Date(user.createdAt).toLocaleDateString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}