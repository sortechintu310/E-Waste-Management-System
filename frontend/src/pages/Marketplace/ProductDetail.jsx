import { useState, useEffect, useCallback } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { marketplaceService } from "../../services/marketplaceService";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";
import {
  FaRecycle, FaArrowLeft, FaRupeeSign, FaCoins, FaShoppingCart,
  FaChevronLeft, FaChevronRight, FaStar, FaRegStar, FaUser,
  FaCalendarAlt, FaCheckCircle, FaPlay
} from "react-icons/fa";
import "./ProductDetail.css";

const COND = { LIKE_NEW: "Like New", GOOD: "Good", FAIR: "Fair", REFURBISHED: "Refurbished" };
const RATE = 10;

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [mIdx, setMIdx] = useState(0);
  const [availPts, setAvailPts] = useState(0);
  const [checkoutMode, setCheckoutMode] = useState(false);
  const [form, setForm] = useState({ usePoints: 0, address: "", phone: "" });
  const [placing, setPlacing] = useState(false);

  const load = useCallback(async () => {
    try {
      const data = await marketplaceService.getProduct(id);
      setProduct(data.product);
      if (isAuthenticated) {
        const r = await api.get("/requests/rewards").then(r => r.data);
        setAvailPts(r.availablePoints || 0);
      }
    } catch { toast.error("Product not found"); }
    finally { setLoading(false); }
  }, [id, isAuthenticated]);

  useEffect(() => { load(); }, [load]);

  const calc = () => {
    if (!product) return { total: 0, disc: 0, pay: 0, pts: 0 };
    const total = parseFloat(product.price);
    const req = Math.min(parseInt(form.usePoints) || 0, availPts);
    const disc = Math.min(req / RATE, total);
    const pts = Math.round(disc * RATE);
    return { total, disc, pay: Math.max(0, total - disc), pts };
  };

  const placeOrder = async () => {
    if (!isAuthenticated) { navigate("/login"); return; }
    if (!form.address.trim()) { toast.error("Enter shipping address"); return; }
    setPlacing(true);
    const { pts } = calc();
    try {
      await marketplaceService.placeOrder({
        productId: product.id, quantity: 1, usePoints: pts,
        shippingAddress: form.address, phone: form.phone,
      });
      toast.success("Order placed! 🎉");
      setCheckoutMode(false);
      load();
    } catch (e) { toast.error(e.response?.data?.message || "Failed"); }
    finally { setPlacing(false); }
  };

  const { total, disc, pay, pts } = calc();
  const avgRating = product?.reviews?.length ? (product.reviews.reduce((s, r) => s + r.rating, 0) / product.reviews.length).toFixed(1) : null;

  if (loading) return <div className="landing pd-page"><nav className="landing-nav"><div className="landing-nav-inner"><Link to="/" className="landing-brand"><FaRecycle /> EcoRecycle</Link></div></nav><div className="pd-loader"><div className="btn-spinner" style={{ width: 32, height: 32, borderWidth: 3 }} /></div></div>;

  if (!product) return <div className="landing pd-page"><nav className="landing-nav"><div className="landing-nav-inner"><Link to="/" className="landing-brand"><FaRecycle /> EcoRecycle</Link></div></nav><div className="pd-empty"><p>Product not found.</p><Link to="/" className="hero-btn hero-btn--primary">Go Home</Link></div></div>;

  return (
    <div className="landing pd-page">
      <nav className="landing-nav">
        <div className="landing-nav-inner">
          <Link to="/" className="landing-brand"><FaRecycle /> EcoRecycle</Link>
          <div className="landing-nav-links">
            <Link to="/">Home</Link>
            <Link to="/awareness">Awareness</Link>
            {isAuthenticated ? <Link to="/dashboard" className="landing-cta-sm">Dashboard</Link> : <Link to="/login" className="landing-cta-sm">Sign In</Link>}
          </div>
        </div>
      </nav>

      <div className="pd-container section-container">
        <Link to={isAuthenticated ? "/dashboard/user/marketplace" : "/"} className="awp-back"><FaArrowLeft /> Back</Link>

        <div className="pd-main">
          {/* Gallery */}
          <div className="pd-gallery">
            {product.media?.length > 0 && (() => {
              const m = product.media[mIdx];
              return m.mediaType === "VIDEO" ? <video src={marketplaceService.getMediaUrl(m.mediaUrl)} className="pd-gallery-img" controls autoPlay /> : <img src={marketplaceService.getMediaUrl(m.mediaUrl)} alt={product.name} className="pd-gallery-img" />;
            })()}
            {product.media?.length > 1 && <>
              <button className="mp-gallery-nav mp-gallery-nav--left" onClick={() => setMIdx(i => (i - 1 + product.media.length) % product.media.length)}><FaChevronLeft /></button>
              <button className="mp-gallery-nav mp-gallery-nav--right" onClick={() => setMIdx(i => (i + 1) % product.media.length)}><FaChevronRight /></button>
            </>}
            {product.media?.length > 1 && (
              <div className="pd-thumbs">
                {product.media.map((m, i) => (
                  <div key={i} className={`pd-thumb ${i === mIdx ? "pd-thumb--active" : ""}`} onClick={() => setMIdx(i)}>
                    {m.mediaType === "VIDEO" ? <div className="pd-thumb-video"><FaPlay /></div> : <img src={marketplaceService.getMediaUrl(m.mediaUrl)} alt="" />}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="pd-info">
            {!checkoutMode ? <>
              <span className="pd-badge">{COND[product.condition]}</span>
              <h1 className="pd-title">{product.name}</h1>
              <p className="pd-cat">{product.category} • {product.stock} in stock</p>

              {avgRating && <div className="pd-rating-summary">
                <div className="pd-stars">{[1,2,3,4,5].map(s => s <= Math.round(avgRating) ? <FaStar key={s} /> : <FaRegStar key={s} />)}</div>
                <span>{avgRating} ({product.reviews.length} review{product.reviews.length !== 1 ? "s" : ""})</span>
              </div>}

              <div className="pd-prices">
                <div className="pd-price-main"><FaRupeeSign /> {parseFloat(product.price).toFixed(0)}</div>
                <div className="pd-price-pts"><FaCoins /> {product.pointsPrice || Math.round(parseFloat(product.price) * RATE)} pts</div>
              </div>

              {product.description && <div className="pd-desc"><h3>Description</h3><p>{product.description}</p></div>}

              <button className="hero-btn hero-btn--primary pd-buy-btn" onClick={() => { if (!isAuthenticated) { navigate("/login"); return; } setForm({ usePoints: 0, address: "", phone: "" }); setCheckoutMode(true); }}>
                <FaShoppingCart /> Buy Now
              </button>
            </> : <div className="mp-checkout">
              <h2 className="mp-checkout-title">Checkout</h2>
              <div className="mp-checkout-product"><span>{product.name}</span><span className="mp-checkout-price">₹{total.toFixed(0)}</span></div>

              {/* Wallet */}
              <div className="mp-wallet">
                <div className="mp-wallet-info">
                  <FaCoins className="mp-wallet-icon" />
                  <div>
                    <span className="mp-wallet-bal">{availPts} pts</span>
                    <span className="mp-wallet-val">Worth ₹{(availPts / RATE).toFixed(0)}</span>
                  </div>
                </div>
                {availPts > 0 && <button type="button" className="mp-use-all-btn" onClick={() => setForm({ ...form, usePoints: Math.min(availPts, Math.round(total * RATE)) })}>Use All</button>}
              </div>

              <div className="mp-checkout-section">
                <label className="mf-label">Redeem Points</label>
                <input type="range" className="mp-points-slider" min={0} max={Math.min(availPts, Math.round(total * RATE))} step={1} value={form.usePoints} onChange={e => setForm({ ...form, usePoints: e.target.value })} />
                <div className="mp-points-slider-labels"><span>0 pts</span><span className="mp-slider-val">{pts} pts (₹{disc.toFixed(0)} off)</span></div>
              </div>
              <div className="mp-bill">
                <div className="mp-bill-row"><span>Subtotal</span><span>₹{total.toFixed(0)}</span></div>
                {disc > 0 && <div className="mp-bill-row mp-bill-discount"><span>Points ({pts} pts)</span><span>-₹{disc.toFixed(0)}</span></div>}
                <div className="mp-bill-row mp-bill-total"><span>To Pay</span><span>₹{pay.toFixed(0)}</span></div>
                {pay === 0 && <p className="mp-free-text">🎉 Fully covered by reward points!</p>}
              </div>
              <div className="mp-checkout-section">
                <label className="mf-label">Shipping Address <span className="mf-req">*</span></label>
                <textarea className="mf-textarea" rows={2} placeholder="Enter delivery address..." value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} />
              </div>
              <div className="mp-checkout-section">
                <label className="mf-label">Phone</label>
                <div className="mf-input-wrap"><input type="tel" className="mf-input" placeholder="9876543210" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} /></div>
              </div>
              <div className="mp-checkout-actions">
                <button className="modal-cancel-btn" onClick={() => setCheckoutMode(false)}>Back</button>
                <button className="auth-submit-btn modal-submit" disabled={placing} onClick={placeOrder}>
                  <span className="btn-content">{placing ? <span className="btn-spinner" /> : <><FaCheckCircle /> Place Order</>}</span>
                </button>
              </div>
            </div>}
          </div>
        </div>

        {/* Reviews Section */}
        <div className="pd-reviews-section">
          <h2 className="pd-reviews-title">Customer Reviews {product.reviews?.length > 0 && <span className="pd-reviews-count">({product.reviews.length})</span>}</h2>
          {(!product.reviews || product.reviews.length === 0) ? (
            <p className="pd-no-reviews">No reviews yet. Be the first to review this product!</p>
          ) : (
            <div className="pd-reviews-list">
              {product.reviews.map((r) => (
                <div className="pd-review-card" key={r.id}>
                  <div className="pd-review-header">
                    <div className="pd-review-user"><FaUser /> {r.reviewer?.name || "User"}</div>
                    <div className="pd-review-stars">{[1,2,3,4,5].map(s => s <= r.rating ? <FaStar key={s} className="pd-star--filled" /> : <FaRegStar key={s} />)}</div>
                  </div>
                  {r.comment && <p className="pd-review-comment">{r.comment}</p>}
                  <span className="pd-review-date"><FaCalendarAlt /> {new Date(r.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <footer className="landing-footer">
        <div className="section-container footer-inner">
          <div className="footer-brand"><FaRecycle /> EcoRecycle</div>
          <p className="footer-copy">© {new Date().getFullYear()} EcoRecycle. Built for a greener planet.</p>
        </div>
      </footer>
    </div>
  );
}
