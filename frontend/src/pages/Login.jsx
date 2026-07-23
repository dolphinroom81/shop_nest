import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { Eye, EyeOff } from "lucide-react";

export default function Login() {
  const [formData, setFormData] = useState({ username: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const res = await axios.post("http://localhost:5000/api/auth/login", formData);
      localStorage.setItem("userToken", res.data.token);
      localStorage.setItem("userData", JSON.stringify(res.data));
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Invalid credentials");
    }
  };

  return (
    <div className="bg-dark text-light min-vh-100 d-flex align-items-center justify-content-center p-3" style={{ backgroundColor: "#121212" }}>
      <div className="p-4 rounded border border-secondary shadow-sm w-100" style={{ maxWidth: "400px", backgroundColor: "#1e1e1e" }}>
        <h3 className="fw-bold text-center mb-3" style={{ color: "#ffe600" }}>ShopNest Login</h3>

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

          <button type="submit" className="btn w-100 fw-bold border-0 mt-2" style={{ backgroundColor: "#123088", color: "#fff" }}>
            Sign In
          </button>
        </form>

        <div className="text-center mt-3 small text-secondary">
          Don't have an account? <Link to="/signup" className="text-info text-decoration-none">Sign up</Link>
        </div>
      </div>
    </div>
  );
}