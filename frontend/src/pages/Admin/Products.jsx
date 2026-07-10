import { useState, useEffect, useCallback } from "react";
import { toast } from "react-hot-toast";
import { marketplaceService } from "../../services/marketplaceService";
import {
  FaPlusCircle, FaTimes, FaTrashAlt, FaBoxOpen,
  FaImage, FaRupeeSign, FaCoins, FaTruck, FaEdit
} from "react-icons/fa";
import "./Products.css";

const CONDITIONS = ["LIKE_NEW", "GOOD", "FAIR", "REFURBISHED"];
const CONDITION_LABELS = { LIKE_NEW: "Like New", GOOD: "Good", FAIR: "Fair", REFURBISHED: "Refurbished" };
const ORDER_STATUS = ["PENDING", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED"];
const STATUS_COLORS = { PENDING: "#fbbf24", CONFIRMED: "#10b981", SHIPPED: "#06b6d4", DELIVERED: "#8b5cf6", CANCELLED: "#ef4444" };

export default function Products() {
  const [tab, setTab] = useState("products");
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [editingId, setEditingId] = useState(null);

  const [formData, setFormData] = useState({
    name: "", description: "", price: "", category: "", stock: "1", condition: "GOOD",
  });
  const [mediaFiles, setMediaFiles] = useState([]);

  const load = useCallback(async () => {
    try {
      const [pData, oData] = await Promise.all([
        marketplaceService.getAdminProducts(),
        marketplaceService.getAllOrders(),
      ]);
      setProducts(pData.products || []);
      setOrders(oData.orders || []);
    } catch { toast.error("Failed to load data"); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const openCreateModal = () => {
    setEditingId(null);
    setFormData({ name: "", description: "", price: "", category: "", stock: "1", condition: "GOOD" });
    setMediaFiles([]);
    setModalOpen(true);
  };

  const openEditModal = (p) => {
    setEditingId(p.id);
    setFormData({
      name: p.name || "",
      description: p.description || "",
      price: String(parseFloat(p.price) || ""),
      category: p.category || "",
      stock: String(p.stock || 1),
      condition: p.condition || "GOOD",
    });
    setMediaFiles([]);
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!editingId && mediaFiles.length === 0) { toast.error("Add at least 1 photo"); return; }
    if (mediaFiles.length > 5) { toast.error("Max 5 files"); return; }
    setSubmitting(true);
    try {
      const fd = new FormData();
      Object.entries(formData).forEach(([k, v]) => fd.append(k, v));
      mediaFiles.forEach((f) => fd.append("media", f));

      if (editingId) {
        await marketplaceService.updateProduct(editingId, fd);
        toast.success("Product updated!");
      } else {
        await marketplaceService.createProduct(fd);
        toast.success("Product added!");
      }
      setModalOpen(false);
      setLoading(true);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed");
    } finally { setSubmitting(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this product permanently?")) return;
    setDeletingId(id);
    try {
      await marketplaceService.deleteProduct(id);
      toast.success("Deleted");
      setProducts((p) => p.filter((x) => x.id !== id));
    } catch { toast.error("Delete failed"); }
    finally { setDeletingId(null); }
  };

  const handleOrderStatus = async (id, status) => {
    try {
      await marketplaceService.updateOrderStatus(id, status);
      toast.success(`Updated to ${status}`);
      setOrders((prev) => prev.map((o) => o.id === id ? { ...o, status } : o));
    } catch { toast.error("Failed to update"); }
  };

  return (
    <div className="awareness-page">
      <div className="centers-header">
        <div>
          <h1 className="page-title">Marketplace</h1>
          <p className="page-subtitle">Manage recycled products and orders.</p>
        </div>
        <button className="add-center-btn" onClick={openCreateModal}>
          <FaPlusCircle /> <span>Add Product</span>
        </button>
      </div>

      {/* Stats */}
      <div className="centers-stats">
        <div className="cstat"><FaBoxOpen className="cstat-icon" /><div><span className="cstat-value">{products.length}</span><span className="cstat-label">Products</span></div></div>
        <div className="cstat"><FaTruck className="cstat-icon cstat-icon--cyan" /><div><span className="cstat-value">{orders.length}</span><span className="cstat-label">Orders</span></div></div>
        <div className="cstat"><FaRupeeSign className="cstat-icon cstat-icon--green" /><div><span className="cstat-value">₹{orders.reduce((s, o) => s + parseFloat(o.cashPaid || 0), 0).toFixed(0)}</span><span className="cstat-label">Revenue</span></div></div>
      </div>

      {/* Tabs */}
      <div className="mp-tabs">
        <button className={`mp-tab ${tab === "products" ? "mp-tab--active" : ""}`} onClick={() => setTab("products")}>Products</button>
        <button className={`mp-tab ${tab === "orders" ? "mp-tab--active" : ""}`} onClick={() => setTab("orders")}>Orders ({orders.length})</button>
      </div>

      {loading ? (
        <div className="centers-loader"><div className="btn-spinner" style={{ width: 32, height: 32, borderWidth: 3 }} /></div>
      ) : tab === "products" ? (
        <div className="awareness-grid">
          {products.length === 0 ? (
            <div className="centers-empty" style={{ gridColumn: "1 / -1" }}>
              <FaBoxOpen size={48} /><p>No products yet.</p>
              <button className="add-center-btn add-center-btn--sm" onClick={openCreateModal}><FaPlusCircle /> Add First Product</button>
            </div>
          ) : products.map((p) => (
            <div className="aw-card mp-card" key={p.id}>
              <div className="aw-card-media">
                {p.media?.[0] ? (
                  p.media[0].mediaType === "VIDEO" ?
                    <video src={marketplaceService.getMediaUrl(p.media[0].mediaUrl)} className="aw-media" muted /> :
                    <img src={marketplaceService.getMediaUrl(p.media[0].mediaUrl)} alt={p.name} className="aw-media" />
                ) : <div className="aw-media-placeholder"><FaImage /></div>}
                <span className="aw-type-badge"><FaRupeeSign /> ₹{parseFloat(p.price).toFixed(0)}</span>
                {p.media?.length > 1 && <span className="mp-media-count"><FaImage /> {p.media.length}</span>}
              </div>
              <div className="aw-card-body">
                <h3 className="aw-card-title">{p.name}</h3>
                <div className="mp-card-meta">
                  <span className="mp-condition">{CONDITION_LABELS[p.condition]}</span>
                  <span className="mp-stock">{p.stock} in stock</span>
                </div>
                <div className="aw-card-footer">
                  <span className="aw-card-date">{new Date(p.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</span>
                  <div className="aw-card-actions">
                    <button className="edit-btn" title="Edit" onClick={() => openEditModal(p)}>
                      <FaEdit />
                    </button>
                    <button className="delete-btn" disabled={deletingId === p.id} onClick={() => handleDelete(p.id)}>
                      {deletingId === p.id ? <div className="btn-spinner" style={{ width: 14, height: 14 }} /> : <FaTrashAlt />}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* Orders tab */
        <div className="mp-orders">
          {orders.length === 0 ? (
            <div className="centers-empty"><FaTruck size={48} /><p>No orders yet.</p></div>
          ) : orders.map((o) => (
            <div className="mp-order-row" key={o.id}>
              <div className="mp-order-product">
                {o.product?.media?.[0] && <img src={marketplaceService.getMediaUrl(o.product.media[0].mediaUrl)} alt="" className="mp-order-thumb" />}
                <div>
                  <p className="mp-order-name">{o.product?.name}</p>
                  <p className="mp-order-buyer">{o.buyer?.name} • {o.buyer?.email}</p>
                </div>
              </div>
              <div className="mp-order-details">
                <span>₹{parseFloat(o.totalAmount).toFixed(0)} total</span>
                {parseFloat(o.pointsDiscount) > 0 && <span className="mp-pts-disc">-₹{parseFloat(o.pointsDiscount).toFixed(0)} pts</span>}
                <span className="mp-cash-paid">₹{parseFloat(o.cashPaid).toFixed(0)} paid</span>
              </div>
              <div className="mp-order-status-wrap">
                <select className="mp-status-select" value={o.status} style={{ borderColor: STATUS_COLORS[o.status] }} onChange={(e) => handleOrderStatus(o.id, e.target.value)}>
                  {ORDER_STATUS.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Add/Edit Product Modal ── */}
      {modalOpen && (
        <div className="modal-overlay" onClick={() => setModalOpen(false)}>
          <div className="modal-container" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h2 className="modal-title">{editingId ? "Edit Product" : "Add Product"}</h2>
                <p className="modal-subtitle">{editingId ? "Update product details." : "List a recycled product for sale."}</p>
              </div>
              <button className="modal-close" onClick={() => setModalOpen(false)}><FaTimes /></button>
            </div>
            <form className="modal-form" onSubmit={handleSubmit}>
              <div className="mf-group mf-full">
                <label className="mf-label">Product Name <span className="mf-req">*</span></label>
                <div className="mf-input-wrap"><FaBoxOpen className="mf-icon" /><input type="text" className="mf-input" placeholder="e.g. Refurbished Laptop" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required /></div>
              </div>
              <div className="mf-group">
                <label className="mf-label">Price (₹) <span className="mf-req">*</span></label>
                <div className="mf-input-wrap"><FaRupeeSign className="mf-icon" /><input type="number" className="mf-input" placeholder="499" min="1" value={formData.price} onChange={(e) => setFormData({ ...formData, price: e.target.value })} required /></div>
              </div>
              <div className="mf-group">
                <label className="mf-label">Category <span className="mf-req">*</span></label>
                <div className="mf-input-wrap"><FaBoxOpen className="mf-icon" /><input type="text" className="mf-input" placeholder="e.g. Laptops, Phones" value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })} required /></div>
              </div>
              <div className="mf-group">
                <label className="mf-label">Stock</label>
                <div className="mf-input-wrap"><FaBoxOpen className="mf-icon" /><input type="number" className="mf-input" min="1" value={formData.stock} onChange={(e) => setFormData({ ...formData, stock: e.target.value })} /></div>
              </div>
              <div className="mf-group">
                <label className="mf-label">Condition</label>
                <div className="mf-input-wrap">
                  <select className="mf-input mf-select" value={formData.condition} onChange={(e) => setFormData({ ...formData, condition: e.target.value })}>
                    {CONDITIONS.map((c) => <option key={c} value={c}>{CONDITION_LABELS[c]}</option>)}
                  </select>
                </div>
              </div>
              <div className="mf-group mf-full">
                <label className="mf-label">Description</label>
                <textarea className="mf-textarea" rows={3} placeholder="Describe the product..." value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} />
              </div>
              <div className="mf-group mf-full">
                <label className="mf-label">
                  Media (1–5 images/videos) {editingId ? <span className="mf-hint">Leave empty to keep current</span> : <span className="mf-req">*</span>}
                </label>
                <input type="file" className="mf-file-input" accept="image/*,video/*" multiple onChange={(e) => setMediaFiles(Array.from(e.target.files).slice(0, 5))} />
                {mediaFiles.length > 0 && <p className="mp-file-count">{mediaFiles.length} file(s) selected</p>}
              </div>
              <div className="modal-actions mf-full">
                <button type="button" className="modal-cancel-btn" onClick={() => setModalOpen(false)}>Cancel</button>
                <button type="submit" className="auth-submit-btn modal-submit" disabled={submitting}>
                  <span className="btn-content">{submitting ? <span className="btn-spinner" /> : editingId ? <><FaEdit /> Update</> : <><FaPlusCircle /> Add Product</>}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
