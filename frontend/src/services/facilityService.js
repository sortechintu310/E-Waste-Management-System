import api from "./api";

export const facilityService = {
  getFacilities: async () => {
    const response = await api.get("/facilities");
    return response.data;
  },

  addFacility: async (facilityData) => {
    const response = await api.post("/facilities", facilityData);
    return response.data;
  },

  deleteFacility: async (id) => {
    const response = await api.delete(`/facilities/${id}`);
    return response.data;
  }
};
