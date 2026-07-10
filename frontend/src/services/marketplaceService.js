import api from "./api";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5005";
const POINTS_RATE = 10; // 10 pts = ₹1

export const marketplaceService = {
  // ── Public ──
  getProducts: async () => {
    const res = await api.get("/marketplace/products");
    return res.data;
  },

  getProduct: async (id) => {
    const res = await api.get(`/marketplace/products/${id}`);
    return res.data;
  },

  // ── User ──
  placeOrder: async (orderData) => {
    const res = await api.post("/marketplace/orders", orderData);
    return res.data;
  },

  getMyOrders: async () => {
    const res = await api.get("/marketplace/orders/mine");
    return res.data;
  },

  // ── Admin ──
  getAdminProducts: async () => {
    const res = await api.get("/marketplace/admin/products");
    return res.data;
  },

  createProduct: async (formData) => {
    const res = await api.post("/marketplace/admin/products", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data;
  },

  deleteProduct: async (id) => {
    const res = await api.delete(`/marketplace/admin/products/${id}`);
    return res.data;
  },

  updateProduct: async (id, formData) => {
    const res = await api.put(`/marketplace/admin/products/${id}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data;
  },

  getAllOrders: async () => {
    const res = await api.get("/marketplace/admin/orders");
    return res.data;
  },

  updateOrderStatus: async (id, status) => {
    const res = await api.patch(`/marketplace/admin/orders/${id}/status`, { status });
    return res.data;
  },

  // ── Reviews ──
  getProductReviews: async (productId) => {
    const res = await api.get(`/marketplace/products/${productId}/reviews`);
    return res.data;
  },

  createReview: async (data) => {
    const res = await api.post("/marketplace/reviews", data);
    return res.data;
  },

  // ── Helpers ──
  getMediaUrl: (path) => {
    if (!path) return null;
    return `${API_BASE}${path}`;
  },

  pointsToRupees: (pts) => (pts / POINTS_RATE).toFixed(2),
  rupeesToPoints: (rupees) => Math.round(rupees * POINTS_RATE),
  POINTS_RATE,
};
