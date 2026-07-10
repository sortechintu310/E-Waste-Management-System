import { useState, useEffect, useCallback } from "react";
import { toast } from "react-hot-toast";
import { facilityService } from "../../services/facilityService";
import {
  FaMapMarkerAlt, FaCity, FaMap, FaEnvelope, FaPhone,
  FaPlusCircle, FaTimes, FaTrashAlt, FaBuilding, FaCheckCircle
} from "react-icons/fa";
import {
  HiOutlineLocationMarker, HiOutlineMail, HiOutlinePhone,
  HiOutlineOfficeBuilding
} from "react-icons/hi";
import "./AddCenter.css";

const EMPTY_FORM = {
  name: "", address: "", city: "", state: "",
  latitude: "", longitude: "", contactNumber: "", email: ""
};

export default function AddCenter() {
  const [facilities, setFacilities] = useState([]);
  const [fetching, setFetching] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  /* ── Fetch ── */
  const loadFacilities = useCallback(async () => {
    try {
      const data = await facilityService.getFacilities();
      setFacilities(data.facilities || []);
    } catch {
      toast.error("Failed to load facilities");
    } finally {
      setFetching(false);
    }
  }, []);

  useEffect(() => { loadFacilities(); }, [loadFacilities]);

  /* ── Handlers ── */
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const openModal = () => { setFormData(EMPTY_FORM); setModalOpen(true); };
  const closeModal = () => setModalOpen(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        ...formData,
        latitude: formData.latitude ? parseFloat(formData.latitude) : null,
        longitude: formData.longitude ? parseFloat(formData.longitude) : null,
      };
      await facilityService.addFacility(payload);
      toast.success("Facility added successfully!");
      closeModal();
      setFetching(true);
      loadFacilities();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to add facility");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this facility permanently?")) return;
    setDeletingId(id);
    try {
      await facilityService.deleteFacility(id);
      toast.success("Facility deleted");
      setFacilities((prev) => prev.filter((f) => f.id !== id));
    } catch {
      toast.error("Delete failed");
    } finally {
      setDeletingId(null);
    }
  };

  /* ── Render ── */
  return (
    <div className="centers-page">
      {/* Header */}
      <div className="centers-header">
        <div>
          <h1 className="page-title">E-Waste Centers</h1>
          <p className="page-subtitle">Manage verified collection facilities across the network.</p>
        </div>
        <button className="add-center-btn" onClick={openModal}>
          <FaPlusCircle /> <span>Add Center</span>
        </button>
      </div>

      {/* Stats strip */}
      <div className="centers-stats">
        <div className="cstat">
          <FaBuilding className="cstat-icon" />
          <div>
            <span className="cstat-value">{facilities.length}</span>
            <span className="cstat-label">Total Centers</span>
          </div>
        </div>
        <div className="cstat">
          <FaCheckCircle className="cstat-icon cstat-icon--green" />
          <div>
            <span className="cstat-value">{facilities.filter(f => f.isVerified).length}</span>
            <span className="cstat-label">Verified</span>
          </div>
        </div>
        <div className="cstat">
          <FaMapMarkerAlt className="cstat-icon cstat-icon--cyan" />
          <div>
            <span className="cstat-value">{new Set(facilities.map(f => f.city)).size}</span>
            <span className="cstat-label">Cities Covered</span>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="centers-table-wrap">
        {fetching ? (
          <div className="centers-loader">
            <div className="btn-spinner" style={{ width: 32, height: 32, borderWidth: 3 }} />
          </div>
        ) : facilities.length === 0 ? (
          <div className="centers-empty">
            <HiOutlineOfficeBuilding size={48} />
            <p>No facilities registered yet.</p>
            <button className="add-center-btn add-center-btn--sm" onClick={openModal}>
              <FaPlusCircle /> Add your first center
            </button>
          </div>
        ) : (
          <table className="centers-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Facility Name</th>
                <th>City</th>
                <th>State</th>
                <th>Contact</th>
                <th>Coordinates</th>
                <th style={{ textAlign: "center" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {facilities.map((f, i) => (
                <tr key={f.id} className="centers-row">
                  <td className="centers-idx">{i + 1}</td>
                  <td>
                    <div className="facility-name-cell">
                      <span className="facility-avatar"><FaBuilding /></span>
                      <div>
                        <span className="facility-name">{f.name}</span>
                        <span className="facility-addr">{f.address}</span>
                      </div>
                    </div>
                  </td>
                  <td>{f.city}</td>
                  <td>{f.state}</td>
                  <td>
                    {f.contactNumber && <span className="contact-chip"><HiOutlinePhone /> {f.contactNumber}</span>}
                    {f.email && <span className="contact-chip"><HiOutlineMail /> {f.email}</span>}
                    {!f.contactNumber && !f.email && <span className="text-muted">—</span>}
                  </td>
                  <td>
                    {f.latitude && f.longitude ? (
                      <span className="coord-chip"><HiOutlineLocationMarker /> {f.latitude.toFixed(4)}, {f.longitude.toFixed(4)}</span>
                    ) : <span className="text-muted">Not set</span>}
                  </td>
                  <td style={{ textAlign: "center" }}>
                    <button
                      className="delete-btn"
                      disabled={deletingId === f.id}
                      onClick={() => handleDelete(f.id)}
                      title="Delete facility"
                    >
                      {deletingId === f.id
                        ? <div className="btn-spinner" style={{ width: 14, height: 14 }} />
                        : <FaTrashAlt />
                      }
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* ── Modal ── */}
      {modalOpen && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-container" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h2 className="modal-title">Add New Facility</h2>
                <p className="modal-subtitle">Register a verified e-waste collection center.</p>
              </div>
              <button className="modal-close" onClick={closeModal}><FaTimes /></button>
            </div>

            <form className="modal-form" onSubmit={handleSubmit}>
              {/* Name – full width */}
              <div className="mf-group mf-full">
                <label className="mf-label">Facility Name <span className="mf-req">*</span></label>
                <div className="mf-input-wrap">
                  <HiOutlineOfficeBuilding className="mf-icon" />
                  <input type="text" name="name" className="mf-input" placeholder="E.g. GreenTech Recycling Hub" value={formData.name} onChange={handleChange} required />
                </div>
              </div>

              {/* Address – full width */}
              <div className="mf-group mf-full">
                <label className="mf-label">Address <span className="mf-req">*</span></label>
                <div className="mf-input-wrap">
                  <FaMap className="mf-icon" />
                  <input type="text" name="address" className="mf-input" placeholder="Full street address" value={formData.address} onChange={handleChange} required />
                </div>
              </div>

              {/* City / State */}
              <div className="mf-group">
                <label className="mf-label">City <span className="mf-req">*</span></label>
                <div className="mf-input-wrap">
                  <FaCity className="mf-icon" />
                  <input type="text" name="city" className="mf-input" placeholder="City" value={formData.city} onChange={handleChange} required />
                </div>
              </div>
              <div className="mf-group">
                <label className="mf-label">State <span className="mf-req">*</span></label>
                <div className="mf-input-wrap">
                  <FaMap className="mf-icon" />
                  <input type="text" name="state" className="mf-input" placeholder="State" value={formData.state} onChange={handleChange} required />
                </div>
              </div>

              {/* Lat / Long */}
              <div className="mf-group">
                <label className="mf-label">Latitude</label>
                <div className="mf-input-wrap">
                  <FaMapMarkerAlt className="mf-icon" />
                  <input type="number" step="any" name="latitude" className="mf-input" placeholder="19.0760" value={formData.latitude} onChange={handleChange} />
                </div>
              </div>
              <div className="mf-group">
                <label className="mf-label">Longitude</label>
                <div className="mf-input-wrap">
                  <FaMapMarkerAlt className="mf-icon" />
                  <input type="number" step="any" name="longitude" className="mf-input" placeholder="72.8777" value={formData.longitude} onChange={handleChange} />
                </div>
              </div>

              {/* Contact / Email */}
              <div className="mf-group">
                <label className="mf-label">Contact Number</label>
                <div className="mf-input-wrap">
                  <FaPhone className="mf-icon" />
                  <input type="text" name="contactNumber" className="mf-input" placeholder="+91 98765 43210" value={formData.contactNumber} onChange={handleChange} />
                </div>
              </div>
              <div className="mf-group">
                <label className="mf-label">Email</label>
                <div className="mf-input-wrap">
                  <FaEnvelope className="mf-icon" />
                  <input type="email" name="email" className="mf-input" placeholder="center@example.com" value={formData.email} onChange={handleChange} />
                </div>
              </div>

              {/* Actions */}
              <div className="modal-actions mf-full">
                <button type="button" className="modal-cancel-btn" onClick={closeModal}>Cancel</button>
                <button type="submit" className="auth-submit-btn modal-submit" disabled={submitting}>
                  <span className="btn-content">
                    {submitting ? <span className="btn-spinner" /> : <><FaPlusCircle /> Add Facility</>}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
