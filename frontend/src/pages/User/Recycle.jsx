import { useState, useEffect, useCallback } from "react";
import { toast } from "react-hot-toast";
import { requestService, categoryService } from "../../services/requestService";
import { facilityService } from "../../services/facilityService";
import {
  FaPlusCircle, FaTimes, FaRecycle, FaTrophy, FaBoxOpen,
  FaMapMarkerAlt, FaCalendarAlt, FaStickyNote
} from "react-icons/fa";
import {
  HiOutlineClock, HiOutlineTruck, HiOutlineOfficeBuilding,
  HiOutlineBadgeCheck, HiOutlineXCircle, HiOutlineCheckCircle,
  HiOutlineClipboardList
} from "react-icons/hi";
import "./Recycle.css";

const STATUS_TIMELINE = [
  { key: "PENDING", label: "Pending", icon: <HiOutlineClock /> },
  { key: "PICKUP_SCHEDULED", label: "Pickup Scheduled", icon: <HiOutlineClipboardList /> },
  { key: "PICKED_UP", label: "Picked Up", icon: <HiOutlineTruck /> },
  { key: "REACHED_FACILITY", label: "Reached Facility", icon: <HiOutlineOfficeBuilding /> },
  { key: "RECYCLED", label: "Recycled", icon: <HiOutlineBadgeCheck /> },
];

function getStatusIdx(status) {
  if (status === "REJECTED") return -1;
  return STATUS_TIMELINE.findIndex((s) => s.key === status);
}

export default function Recycle() {
  const [requests, setRequests] = useState([]);
  const [rewardInfo, setRewardInfo] = useState({ availablePoints: 0, totalPoints: 0 });
  const [categories, setCategories] = useState([]);
  const [facilities, setFacilities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [expandedId, setExpandedId] = useState(null);

  const [formData, setFormData] = useState({
    facilityId: "",
    type: "PICKUP",
    scheduledDate: "",
    address: "",
    notes: "",
    items: [{ categoryId: "", quantity: 1, approxWeight: "" }],
  });

  const loadData = useCallback(async () => {
    try {
      const [reqData, rewardData, catData, facData] = await Promise.all([
        requestService.getMyRequests(),
        requestService.getMyRewards(),
        categoryService.getCategories(),
        facilityService.getFacilities(),
      ]);
      setRequests(reqData.requests || []);
      setRewardInfo(rewardData);
      setCategories(catData.categories || []);
      setFacilities(facData.facilities || []);
    } catch {
      toast.error("Failed to load data");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  /* ── Form Helpers ── */
  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleItemChange = (idx, field, value) => {
    const updated = [...formData.items];
    updated[idx] = { ...updated[idx], [field]: value };
    setFormData({ ...formData, items: updated });
  };

  const addItem = () => setFormData({ ...formData, items: [...formData.items, { categoryId: "", quantity: 1, approxWeight: "" }] });

  const removeItem = (idx) => {
    if (formData.items.length <= 1) return;
    setFormData({ ...formData, items: formData.items.filter((_, i) => i !== idx) });
  };

  const openModal = () => {
    setFormData({ facilityId: "", type: "PICKUP", scheduledDate: "", address: "", notes: "", items: [{ categoryId: "", quantity: 1, approxWeight: "" }] });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.items.every((i) => i.categoryId)) {
      toast.error("Please select a category for every item");
      return;
    }
    setSubmitting(true);
    try {
      await requestService.createRequest({
        ...formData,
        items: formData.items.map((i) => ({
          categoryId: i.categoryId,
          quantity: parseInt(i.quantity) || 1,
          approxWeight: i.approxWeight ? parseFloat(i.approxWeight) : null,
        })),
      });
      toast.success("Recycle request submitted!");
      setModalOpen(false);
      setLoading(true);
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to submit request");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="centers-loader"><div className="btn-spinner" style={{ width: 32, height: 32, borderWidth: 3 }} /></div>;
  }

  return (
    <div className="recycle-page">
      {/* Header */}
      <div className="centers-header">
        <div>
          <h1 className="page-title">Recycle E-Waste</h1>
          <p className="page-subtitle">Submit items for responsible recycling and earn reward points.</p>
        </div>
        <button className="add-center-btn" onClick={openModal}>
          <FaPlusCircle /> <span>New Request</span>
        </button>
      </div>

      {/* Stats */}
      <div className="centers-stats">
        <div className="cstat">
          <FaBoxOpen className="cstat-icon" />
          <div><span className="cstat-value">{requests.length}</span><span className="cstat-label">Total Requests</span></div>
        </div>
        <div className="cstat">
          <FaRecycle className="cstat-icon cstat-icon--green" />
          <div><span className="cstat-value">{requests.filter((r) => r.status === "RECYCLED").length}</span><span className="cstat-label">Recycled</span></div>
        </div>
        <div className="cstat">
          <FaTrophy className="cstat-icon cstat-icon--cyan" />
          <div><span className="cstat-value">{rewardInfo.availablePoints || 0}</span><span className="cstat-label">Reward Points</span></div>
        </div>
      </div>

      {/* Request Cards */}
      {requests.length === 0 ? (
        <div className="centers-table-wrap">
          <div className="centers-empty">
            <FaRecycle size={48} />
            <p>No recycle requests yet. Start by adding one!</p>
            <button className="add-center-btn add-center-btn--sm" onClick={openModal}><FaPlusCircle /> New Request</button>
          </div>
        </div>
      ) : (
        <div className="request-list">
          {requests.map((req) => {
            const statusIdx = getStatusIdx(req.status);
            const isRejected = req.status === "REJECTED";
            const isExpanded = expandedId === req.id;
            const earnedReward = req.rewards?.find((r) => r.type === "EARNED");

            return (
              <div className={`request-card ${isRejected ? "request-card--rejected" : ""}`} key={req.id} onClick={() => setExpandedId(isExpanded ? null : req.id)}>
                {/* Top row */}
                <div className="rc-top">
                  <div className="rc-info">
                    <span className="rc-facility">{req.facility?.name || "Unknown Facility"}</span>
                    <span className="rc-meta">{req.type === "PICKUP" ? "🚚 Pickup" : "📦 Drop-off"} · {new Date(req.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span>
                  </div>
                  <div className="rc-right">
                    {earnedReward && <span className="rc-reward"><FaTrophy /> +{earnedReward.points} pts</span>}
                    <span className={`rc-badge rc-badge--${req.status.toLowerCase()}`}>
                      {isRejected ? <><HiOutlineXCircle /> Rejected</> : req.status === "RECYCLED" ? <><HiOutlineCheckCircle /> Recycled</> : req.status.replace(/_/g, " ")}
                    </span>
                  </div>
                </div>

                {/* Items summary */}
                <div className="rc-items">
                  {req.items?.map((item) => (
                    <span className="rc-item-chip" key={item.id}>
                      {item.category?.name || "Item"} × {item.quantity}
                      {item.approxWeight ? ` (${item.approxWeight}kg)` : ""}
                    </span>
                  ))}
                </div>

                {/* Timeline (expanded) */}
                {isExpanded && !isRejected && (
                  <div className="timeline" onClick={(e) => e.stopPropagation()}>
                    {STATUS_TIMELINE.map((step, i) => {
                      const done = i <= statusIdx;
                      const active = i === statusIdx;
                      return (
                        <div className={`tl-step ${done ? "tl-done" : ""} ${active ? "tl-active" : ""}`} key={step.key}>
                          <div className="tl-dot">{step.icon}</div>
                          {i < STATUS_TIMELINE.length - 1 && <div className="tl-line" />}
                          <span className="tl-label">{step.label}</span>
                        </div>
                      );
                    })}
                  </div>
                )}

                {isExpanded && isRejected && (
                  <div className="timeline-rejected" onClick={(e) => e.stopPropagation()}>
                    <HiOutlineXCircle size={28} /> <span>This request was rejected by the facility.</span>
                  </div>
                )}

                {isExpanded && req.notes && (
                  <div className="rc-notes" onClick={(e) => e.stopPropagation()}><strong>Notes:</strong> {req.notes}</div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* ── New Request Modal ── */}
      {modalOpen && (
        <div className="modal-overlay" onClick={() => setModalOpen(false)}>
          <div className="modal-container modal-container--lg" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div><h2 className="modal-title">New Recycle Request</h2><p className="modal-subtitle">Add items you want to recycle responsibly.</p></div>
              <button className="modal-close" onClick={() => setModalOpen(false)}><FaTimes /></button>
            </div>

            <form className="modal-form" onSubmit={handleSubmit}>
              {/* Facility */}
              <div className="mf-group mf-full">
                <label className="mf-label">Select Facility <span className="mf-req">*</span></label>
                <div className="mf-input-wrap">
                  <FaMapMarkerAlt className="mf-icon" />
                  <select name="facilityId" className="mf-input mf-select" value={formData.facilityId} onChange={handleChange} required>
                    <option value="">Choose a collection center...</option>
                    {facilities.map((f) => <option key={f.id} value={f.id}>{f.name} — {f.city}</option>)}
                  </select>
                </div>
              </div>

              {/* Type + Date */}
              <div className="mf-group">
                <label className="mf-label">Request Type <span className="mf-req">*</span></label>
                <div className="mf-input-wrap">
                  <FaRecycle className="mf-icon" />
                  <select name="type" className="mf-input mf-select" value={formData.type} onChange={handleChange}>
                    <option value="PICKUP">Pickup</option>
                    <option value="DROP_OFF">Drop-off</option>
                  </select>
                </div>
              </div>
              <div className="mf-group">
                <label className="mf-label">Scheduled Date</label>
                <div className="mf-input-wrap">
                  <FaCalendarAlt className="mf-icon" />
                  <input type="date" name="scheduledDate" className="mf-input" value={formData.scheduledDate} onChange={handleChange} />
                </div>
              </div>

              {/* Address */}
              {formData.type === "PICKUP" && (
                <div className="mf-group mf-full">
                  <label className="mf-label">Pickup Address</label>
                  <div className="mf-input-wrap">
                    <FaMapMarkerAlt className="mf-icon" />
                    <input type="text" name="address" className="mf-input" placeholder="Your pickup address" value={formData.address} onChange={handleChange} />
                  </div>
                </div>
              )}

              {/* Items */}
              <div className="mf-full items-section">
                <div className="items-header">
                  <label className="mf-label">Items to Recycle <span className="mf-req">*</span></label>
                  <button type="button" className="item-add-btn" onClick={addItem}><FaPlusCircle /> Add Item</button>
                </div>
                {formData.items.map((item, idx) => (
                  <div className="item-row" key={idx}>
                    <select className="mf-input mf-select item-cat" value={item.categoryId} onChange={(e) => handleItemChange(idx, "categoryId", e.target.value)} required>
                      <option value="">Category...</option>
                      {categories.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.rewardPoints} pts)</option>)}
                    </select>
                    <input type="number" min="1" className="mf-input item-qty" placeholder="Qty" value={item.quantity} onChange={(e) => handleItemChange(idx, "quantity", e.target.value)} />
                    <input type="number" step="0.1" min="0" className="mf-input item-wt" placeholder="kg" value={item.approxWeight} onChange={(e) => handleItemChange(idx, "approxWeight", e.target.value)} />
                    {formData.items.length > 1 && (
                      <button type="button" className="item-remove-btn" onClick={() => removeItem(idx)}><FaTimes /></button>
                    )}
                  </div>
                ))}
              </div>

              {/* Notes */}
              <div className="mf-group mf-full">
                <label className="mf-label">Notes</label>
                <div className="mf-input-wrap">
                  <FaStickyNote className="mf-icon" />
                  <input type="text" name="notes" className="mf-input" placeholder="Any special instructions..." value={formData.notes} onChange={handleChange} />
                </div>
              </div>

              <div className="modal-actions mf-full">
                <button type="button" className="modal-cancel-btn" onClick={() => setModalOpen(false)}>Cancel</button>
                <button type="submit" className="auth-submit-btn modal-submit" disabled={submitting}>
                  <span className="btn-content">{submitting ? <span className="btn-spinner" /> : <><FaRecycle /> Submit Request</>}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
