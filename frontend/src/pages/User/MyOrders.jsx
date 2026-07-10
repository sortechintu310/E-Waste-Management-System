import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-hot-toast";
import { marketplaceService } from "../../services/marketplaceService";
import {
  FaTruck, FaCheckCircle, FaShippingFast, FaTimes,
  FaStar, FaRegStar, FaClock, FaBoxOpen, FaShoppingBag
} from "react-icons/fa";
import "./MyOrders.css";

const STATUS_STEPS = ["CONFIRMED", "SHIPPED", "DELIVERED"];
const STATUS_LABELS = { PENDING: "Pending", CONFIRMED: "Confirmed", SHIPPED: "Shipped", DELIVERED: "Delivered", CANCELLED: "Cancelled" };
const STATUS_ICONS = { PENDING: <FaClock />, CONFIRMED: <FaCheckCircle />, SHIPPED: <FaShippingFast />, DELIVERED: <FaTruck />, CANCELLED: <FaTimes /> };

export default function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reviewingOrder, setReviewingOrder] = useState(null);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: "" });
  const [submittingReview, setSubmittingReview] = useState(false);

  const load = useCallback(async () => {
    try {
      const data = await marketplaceService.getMyOrders();
      setOrders(data.orders || []);
    } catch {} finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const getStep = (status) => status === "CANCELLED" ? -1 : STATUS_STEPS.indexOf(status);

  const handleReview = async () => {
    if (!reviewingOrder) return;
    setSubmittingReview(true);
    try {
      await marketplaceService.createReview({
        orderId: reviewingOrder.id,
        productId: reviewingOrder.productId,
        rating: reviewForm.rating,
        comment: reviewForm.comment,
      });
      toast.success("Review submitted! ⭐");
      setReviewingOrder(null);
      setLoading(true);
      load();
    } catch (e) { toast.error(e.response?.data?.message || "Failed"); }
    finally { setSubmittingReview(false); }
  };

  return (
    <div className="my-orders-page">
      <div className="centers-header">
        <div>
          <h1 className="page-title">My Orders</h1>
          <p className="page-subtitle">Track your purchases and leave reviews.</p>
        </div>
      </div>

      <div className="centers-stats">
        <div className="cstat"><FaShoppingBag className="cstat-icon" /><div><span className="cstat-value">{orders.length}</span><span className="cstat-label">Total Orders</span></div></div>
        <div className="cstat"><FaTruck className="cstat-icon cstat-icon--green" /><div><span className="cstat-value">{orders.filter(o => o.status === "DELIVERED").length}</span><span className="cstat-label">Delivered</span></div></div>
        <div className="cstat"><FaShippingFast className="cstat-icon cstat-icon--cyan" /><div><span className="cstat-value">{orders.filter(o => o.status === "SHIPPED" || o.status === "CONFIRMED").length}</span><span className="cstat-label">In Progress</span></div></div>
      </div>

      {loading ? (
        <div className="centers-loader"><div className="btn-spinner" style={{ width: 32, height: 32, borderWidth: 3 }} /></div>
      ) : orders.length === 0 ? (
        <div className="centers-empty">
          <FaBoxOpen size={48} />
          <p>No orders yet. Start shopping!</p>
          <Link to="/dashboard/user/marketplace" className="add-center-btn add-center-btn--sm"><FaShoppingBag /> Go to Marketplace</Link>
        </div>
      ) : (
        <div className="mo-list">
          {orders.map(o => {
            const step = getStep(o.status);
            const isCancelled = o.status === "CANCELLED";
            return (
              <div className="mo-card" key={o.id}>
                <div className="mo-top">
                  <Link to={`/marketplace/${o.productId}`} className="mo-product-link">
                    {o.product?.media?.[0] && <img src={marketplaceService.getMediaUrl(o.product.media[0].mediaUrl)} alt="" className="mo-thumb" />}
                    <div>
                      <p className="mo-name">{o.product?.name}</p>
                      <p className="mo-date">{new Date(o.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</p>
                    </div>
                  </Link>
                  <div className="mo-amount">
                    <span className="mo-price">₹{parseFloat(o.cashPaid).toFixed(0)}</span>
                    {o.pointsUsed > 0 && <span className="mo-pts">+{o.pointsUsed} pts</span>}
                  </div>
                </div>

                {/* Timeline */}
                {isCancelled ? (
                  <div className="mp-timeline-cancelled"><FaTimes /> Order Cancelled</div>
                ) : (
                  <div className="mp-timeline">
                    {STATUS_STEPS.map((s, i) => {
                      const done = i <= step;
                      return (
                        <div key={s} className={`mp-tl-step ${done ? "mp-tl-step--done" : ""}`}>
                          <div className="mp-tl-dot">{STATUS_ICONS[s]}</div>
                          <span className="mp-tl-label">{STATUS_LABELS[s]}</span>
                          {i < STATUS_STEPS.length - 1 && <div className={`mp-tl-line ${i < step ? "mp-tl-line--done" : ""}`} />}
                        </div>
                      );
                    })}
                  </div>
                )}

                {o.status === "DELIVERED" && !o.hasReview && (
                  <button className="mp-review-btn" onClick={() => { setReviewingOrder(o); setReviewForm({ rating: 5, comment: "" }); }}>
                    <FaStar /> Write a Review
                  </button>
                )}
                {o.status === "DELIVERED" && o.hasReview && (
                  <span className="mp-reviewed-badge"><FaCheckCircle /> Reviewed</span>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Review Modal */}
      {reviewingOrder && (
        <div className="modal-overlay" onClick={() => setReviewingOrder(null)}>
          <div className="modal-container mp-review-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h2 className="modal-title">Write a Review</h2>
                <p className="modal-subtitle">{reviewingOrder.product?.name}</p>
              </div>
              <button className="modal-close" onClick={() => setReviewingOrder(null)}><FaTimes /></button>
            </div>
            <div className="mp-review-form">
              <div className="mp-review-stars-input">
                {[1, 2, 3, 4, 5].map(s => (
                  <button key={s} className={`mp-star-btn ${s <= reviewForm.rating ? "mp-star-btn--active" : ""}`} onClick={() => setReviewForm({ ...reviewForm, rating: s })}>
                    {s <= reviewForm.rating ? <FaStar /> : <FaRegStar />}
                  </button>
                ))}
                <span className="mp-rating-text">{reviewForm.rating}/5</span>
              </div>
              <textarea className="mf-textarea" rows={3} placeholder="Share your experience with this product..." value={reviewForm.comment} onChange={e => setReviewForm({ ...reviewForm, comment: e.target.value })} />
              <div className="mp-checkout-actions">
                <button className="modal-cancel-btn" onClick={() => setReviewingOrder(null)}>Cancel</button>
                <button className="auth-submit-btn modal-submit" disabled={submittingReview} onClick={handleReview}>
                  <span className="btn-content">{submittingReview ? <span className="btn-spinner" /> : <><FaStar /> Submit Review</>}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
