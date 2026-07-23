import React, { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import axios from "axios";
import { Eye, EyeOff } from "lucide-react";

export default function Signup() {
  const [searchParams] = useSearchParams();
  const [formData, setFormData] = useState({
    username: "",
    phone: "",
    password: "",
    referralCode: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  // Extract ?ref=XXXXXX from URL parameter
  useEffect(() => {
    const refCode = searchParams.get("ref");
    if (refCode) {
      console.log("Found Referral Code in URL:", refCode);
      setFormData((prev) => ({ ...prev, referralCode: refCode }));
    }
  }, [searchParams]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      console.log("Submitting Signup Payload:", formData);
      const res = await axios.post("http://localhost:5000/api/auth/signup", formData);

      // Store new user credentials and redirect to home/login
      localStorage.setItem("userToken", res.data.token);
      localStorage.setItem("userData", JSON.stringify(res.data));
      
      alert("Account created successfully!");
      navigate("/");
    } catch (err) {
      console.error("Signup error:", err);
      setError(err.response?.data?.message || "Something went wrong during registration");
    }
  };

  return (
    <div className="bg-dark text-light min-vh-100 d-flex align-items-center justify-content-center p-3" style={{ backgroundColor: "#121212" }}>
      <div className="p-4 rounded border border-secondary shadow-sm w-100" style={{ maxWidth: "400px", backgroundColor: "#1e1e1e" }}>
        <h3 className="fw-bold text-center mb-3" style={{ color: "#ffe600" }}>ShopNest Signup</h3>
        
        {error && <div className="alert alert-danger py-2 small">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label small text-secondary">Username</label>
            <input
              type="text"
              name="username"
              className="form-control bg-dark text-light border-secondary"
              value={formData.username}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label small text-secondary">Phone Number</label>
            <input
              type="text"
              name="phone"
              className="form-control bg-dark text-light border-secondary"
              value={formData.phone}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label small text-secondary">Password</label>
            <div className="input-group">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                className="form-control bg-dark text-light border-secondary border-end-0"
                value={formData.password}
                onChange={handleChange}
                required
              />
              <button
                type="button"
                className="btn btn-outline-secondary border-start-0 border-secondary text-secondary bg-dark"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {/* Referral Code Field */}
          <div className="mb-3">
            <label className="form-label small text-secondary">Referral / Invitation Code</label>
            <input
              type="text"
              name="referralCode"
              className="form-control bg-dark text-light border-secondary"
              placeholder="Enter Referral Code"
              value={formData.referralCode}
              onChange={handleChange}
            />
          </div>

          <button type="submit" className="btn w-100 fw-bold border-0 mt-2" style={{ backgroundColor: "#123088", color: "#fff" }}>
            Create Account
          </button>
        </form>

        <div className="text-center mt-3 small text-secondary">
          Already have an account? <Link to="/login" className="text-info text-decoration-none">Login</Link>
        </div>
      </div>
    </div>
  );
}