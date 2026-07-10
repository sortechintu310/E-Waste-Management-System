import { useState, useEffect, useCallback } from "react";
import { toast } from "react-hot-toast";
import { requestService } from "../../services/requestService";
import {
  FaChevronDown, FaChevronUp, FaTrophy
} from "react-icons/fa";
import {
  HiOutlineClock, HiOutlineTruck, HiOutlineOfficeBuilding,
  HiOutlineBadgeCheck, HiOutlineXCircle, HiOutlineCheckCircle,
  HiOutlineClipboardList
} from "react-icons/hi";
import "./Requests.css";

const STATUS_OPTIONS = [
  { value: "PENDING", label: "Pending", color: "#fbbf24" },
  { value: "PICKUP_SCHEDULED", label: "Pickup Scheduled", color: "#60a5fa" },
  { value: "PICKED_UP", label: "Picked Up", color: "#a855f7" },
  { value: "REACHED_FACILITY", label: "Reached Facility", color: "#22d3ee" },
  { value: "RECYCLED", label: "Recycled", color: "#10b981" },
  { value: "REJECTED", label: "Rejected", color: "#ef4444" },
];

const STATUS_TIMELINE = [
  { key: "PENDING", label: "Pending", icon: <HiOutlineClock /> },
  { key: "PICKUP_SCHEDULED", label: "Scheduled", icon: <HiOutlineClipboardList /> },
  { key: "PICKED_UP", label: "Picked Up", icon: <HiOutlineTruck /> },
  { key: "REACHED_FACILITY", label: "At Facility", icon: <HiOutlineOfficeBuilding /> },
  { key: "RECYCLED", label: "Recycled", icon: <HiOutlineBadgeCheck /> },
];

function getStatusIdx(status) {
  if (status === "REJECTED") return -1;
  return STATUS_TIMELINE.findIndex((s) => s.key === status);
}

export default function Requests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);
  const [filter, setFilter] = useState("ALL");

  const loadRequests = useCallback(async () => {
    try {
      const data = await requestService.getAllRequests();
      setRequests(data.requests || []);
    } catch {
      toast.error("Failed to load requests");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadRequests(); }, [loadRequests]);

  const handleStatusChange = async (id, newStatus) => {
    setUpdatingId(id);
    try {
      await requestService.updateStatus(id, newStatus);
      toast.success(`Status updated to ${newStatus.replace(/_/g, " ")}`);
      // Refresh
      setLoading(true);
      loadRequests();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update status");
    } finally {
      setUpdatingId(null);
    }
  };

  const filtered = filter === "ALL" ? requests : requests.filter((r) => r.status === filter);

  if (loading) {
    return <div className="centers-loader"><div className="btn-spinner" style={{ width: 32, height: 32, borderWidth: 3 }} /></div>;
  }

  return (
    <div className="admin-requests-page">
      <div className="centers-header">
        <div>
          <h1 className="page-title">Recycle Requests</h1>
          <p className="page-subtitle">Review and manage user recycle requests.</p>
        </div>
      </div>

      {/* Filter pills */}
      <div className="req-filters">
        <button className={`req-filter-pill ${filter === "ALL" ? "active" : ""}`} onClick={() => setFilter("ALL")}>
          All <span className="pill-count">{requests.length}</span>
        </button>
        {STATUS_OPTIONS.map((s) => {
          const count = requests.filter((r) => r.status === s.value).length;
          if (count === 0) return null;
          return (
            <button key={s.value} className={`req-filter-pill ${filter === s.value ? "active" : ""}`} onClick={() => setFilter(s.value)} style={filter === s.value ? { borderColor: s.color, color: s.color } : {}}>
              {s.label} <span className="pill-count">{count}</span>
            </button>
          );
        })}
      </div>

      {/* Request list */}
      {filtered.length === 0 ? (
        <div className="centers-table-wrap">
          <div className="centers-empty">
            <HiOutlineClipboardList size={48} />
            <p>No requests found.</p>
          </div>
        </div>
      ) : (
        <div className="admin-req-list">
          {filtered.map((req) => {
            const statusIdx = getStatusIdx(req.status);
            const isRejected = req.status === "REJECTED";
            const isExpanded = expandedId === req.id;
            const earnedReward = req.rewards?.find((r) => r.type === "EARNED");

            return (
              <div className={`request-card ${isRejected ? "request-card--rejected" : ""}`} key={req.id}>
                {/* Header */}
                <div className="rc-top" onClick={() => setExpandedId(isExpanded ? null : req.id)} style={{ cursor: "pointer" }}>
                  <div className="rc-info">
                    <span className="rc-facility">{req.user?.name || "User"} <span className="rc-email">({req.user?.email})</span></span>
                    <span className="rc-meta">
                      {req.facility?.name} · {req.type === "PICKUP" ? "🚚 Pickup" : "📦 Drop-off"} · {new Date(req.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                    </span>
                  </div>
                  <div className="rc-right">
                    {earnedReward && <span className="rc-reward"><FaTrophy /> +{earnedReward.points} pts</span>}
                    <span className={`rc-badge rc-badge--${req.status.toLowerCase()}`}>
                      {isRejected ? <><HiOutlineXCircle /> Rejected</> : req.status === "RECYCLED" ? <><HiOutlineCheckCircle /> Recycled</> : req.status.replace(/_/g, " ")}
                    </span>
                    {isExpanded ? <FaChevronUp className="rc-chevron" /> : <FaChevronDown className="rc-chevron" />}
                  </div>
                </div>

                {/* Items */}
                <div className="rc-items">
                  {req.items?.map((item) => (
                    <span className="rc-item-chip" key={item.id}>
                      {item.category?.name || "Item"} × {item.quantity}
                      {item.approxWeight ? ` (${item.approxWeight}kg)` : ""}
                    </span>
                  ))}
                </div>

                {/* Expanded */}
                {isExpanded && (
                  <div className="admin-expanded">
                    {/* Mini timeline */}
                    {!isRejected && (
                      <div className="timeline timeline--compact">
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

                    {/* Status changer */}
                    <div className="status-changer">
                      <label className="status-changer-label">Update Status:</label>
                      <div className="status-btns">
                        {STATUS_OPTIONS.map((s) => (
                          <button
                            key={s.value}
                            className={`status-btn ${req.status === s.value ? "status-btn--active" : ""}`}
                            style={req.status === s.value ? { borderColor: s.color, color: s.color, background: `${s.color}15` } : {}}
                            disabled={updatingId === req.id || req.status === s.value}
                            onClick={() => handleStatusChange(req.id, s.value)}
                          >
                            {updatingId === req.id ? "..." : s.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {req.notes && <div className="rc-notes"><strong>Notes:</strong> {req.notes}</div>}
                    {req.address && <div className="rc-notes"><strong>Address:</strong> {req.address}</div>}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
