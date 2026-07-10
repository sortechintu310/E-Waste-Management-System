import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  HiOutlineMail, HiOutlineLockClosed, HiOutlineEye, HiOutlineEyeOff,
  HiOutlineExclamationCircle, HiOutlineShieldCheck, HiOutlineLocationMarker,
  HiOutlineGift, HiOutlineArrowRight, HiOutlineRefresh,
} from "react-icons/hi";
import "./Auth.css";

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (error) setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await login(formData);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-brand-panel">
        <div className="auth-brand-content">
          <div className="auth-brand-icon"><HiOutlineRefresh color="#fff" /></div>
          <h2 className="auth-brand-title">EcoRecycle</h2>
          <p className="auth-brand-subtitle">Responsibly dispose your e-waste and earn rewards while saving the planet.</p>
          <ul className="auth-features">
            <li className="auth-feature-item"><span className="auth-feature-icon"><HiOutlineLocationMarker /></span>Find nearest verified e-waste collection centers</li>
            <li className="auth-feature-item"><span className="auth-feature-icon"><HiOutlineShieldCheck /></span>Track your disposal requests in real-time</li>
            <li className="auth-feature-item"><span className="auth-feature-icon"><HiOutlineGift /></span>Earn green reward points for every disposal</li>
          </ul>
        </div>
      </div>

      <div className="auth-form-panel">
        <div className="auth-form-container">
          <div className="auth-form-header">
            <h1>Welcome back</h1>
            <p>Don&apos;t have an account? <Link to="/register">Create one free</Link></p>
          </div>

          {error && (
            <div className="auth-error">
              <HiOutlineExclamationCircle className="auth-error-icon" />
              <span>{error}</span>
            </div>
          )}

          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="login-email">Email address</label>
              <div className="form-input-wrapper">
                <input id="login-email" type="email" name="email" className="form-input" placeholder="you@example.com" value={formData.email} onChange={handleChange} required autoComplete="email" />
                <span className="form-input-icon"><HiOutlineMail /></span>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="login-password">Password</label>
              <div className="form-input-wrapper">
                <input id="login-password" type={showPassword ? "text" : "password"} name="password" className="form-input" placeholder="Enter your password" value={formData.password} onChange={handleChange} required autoComplete="current-password" />
                <span className="form-input-icon"><HiOutlineLockClosed /></span>
                <button type="button" className="password-toggle" onClick={() => setShowPassword(!showPassword)} tabIndex={-1}>{showPassword ? <HiOutlineEyeOff /> : <HiOutlineEye />}</button>
              </div>
            </div>

            <button type="submit" className="auth-submit-btn" disabled={loading}>
              <span className="btn-content">{loading ? <span className="btn-spinner" /> : <>Sign in <HiOutlineArrowRight /></>}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
