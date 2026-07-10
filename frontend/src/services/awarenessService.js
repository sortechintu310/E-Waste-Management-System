import api from "./api";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5005";

export const awarenessService = {
  // Public – no auth
  getPublishedPosts: async () => {
    const response = await api.get("/awareness/published");
    return response.data;
  },

  // Admin
  getAllPosts: async () => {
    const response = await api.get("/awareness");
    return response.data;
  },

  createPost: async (formData) => {
    const response = await api.post("/awareness", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  },

  deletePost: async (id) => {
    const response = await api.delete(`/awareness/${id}`);
    return response.data;
  },

  updatePost: async (id, formData) => {
    const response = await api.put(`/awareness/${id}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  },

  getMediaUrl: (path) => {
    if (!path) return null;
    return `${API_BASE}${path}`;
  },
};
