import api from "./api";

export const requestService = {
  createRequest: async (data) => {
    const response = await api.post("/requests", data);
    return response.data;
  },

  getMyRequests: async () => {
    const response = await api.get("/requests/mine");
    return response.data;
  },

  getMyRewards: async () => {
    const response = await api.get("/requests/rewards");
    return response.data;
  },

  // Admin
  getAllRequests: async () => {
    const response = await api.get("/requests/all");
    return response.data;
  },

  updateStatus: async (id, status) => {
    const response = await api.patch(`/requests/${id}/status`, { status });
    return response.data;
  },
};

export const categoryService = {
  getCategories: async () => {
    const response = await api.get("/categories");
    return response.data;
  },

  updatePoints: async (id, rewardPoints) => {
    const response = await api.patch(`/categories/${id}/points`, { rewardPoints });
    return response.data;
  },
};
