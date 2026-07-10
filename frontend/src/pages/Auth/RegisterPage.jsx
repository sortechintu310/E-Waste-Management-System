import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  HiOutlineMail, HiOutlineLockClosed, HiOutlineEye, HiOutlineEyeOff,
  HiOutlineExclamationCircle, HiOutlineUser, HiOutlinePhone,
  HiOutlineShieldCheck, HiOutlineLocationMarker, HiOutlineGift,
  HiOutlineArrowRight, HiOutlineRefresh,
} from "react-icons/hi";
import "./Auth.css";

export default function RegisterPage() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [formData, setFormData] = useState({
    name: "", email: "", password: "", phone: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (error) setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }
    setLoading(true);
    setError("");
    try {
      await register(formData);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed. Please try again.");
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
          <p className="auth-brand-subtitle">Join thousands making the planet greener through responsible e-waste disposal.</p>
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
            <h1>Create your account</h1>
            <p>Already have an account? <Link to="/login">Sign in</Link></p>
          </div>

          {error && (
            <div className="auth-error">
              <HiOutlineExclamationCircle className="auth-error-icon" />
              <span>{error}</span>
            </div>
          )}

          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label" htmlFor="reg-name">Full Name</label>
                <div className="form-input-wrapper">
                  <input id="reg-name" type="text" name="name" className="form-input" placeholder="John Doe" value={formData.name} onChange={handleChange} required />
                  <span className="form-input-icon"><HiOutlineUser /></span>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="reg-phone">Phone</label>
                <div className="form-input-wrapper">
                  <input id="reg-phone" type="tel" name="phone" className="form-input" placeholder="+91 9876543210" value={formData.phone} onChange={handleChange} />
                  <span className="form-input-icon"><HiOutlinePhone /></span>
                </div>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reg-email">Email address</label>
              <div className="form-input-wrapper">
                <input id="reg-email" type="email" name="email" className="form-input" placeholder="you@example.com" value={formData.email} onChange={handleChange} required autoComplete="email" />
                <span className="form-input-icon"><HiOutlineMail /></span>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reg-password">Password</label>
              <div className="form-input-wrapper">
                <input id="reg-password" type={showPassword ? "text" : "password"} name="password" className="form-input" placeholder="Min 6 characters" value={formData.password} onChange={handleChange} required minLength={6} autoComplete="new-password" />
                <span className="form-input-icon"><HiOutlineLockClosed /></span>
                <button type="button" className="password-toggle" onClick={() => setShowPassword(!showPassword)} tabIndex={-1}>{showPassword ? <HiOutlineEyeOff /> : <HiOutlineEye />}</button>
              </div>
            </div>



            <button type="submit" className="auth-submit-btn" disabled={loading}>
              <span className="btn-content">{loading ? <span className="btn-spinner" /> : <>Create Account <HiOutlineArrowRight /></>}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
