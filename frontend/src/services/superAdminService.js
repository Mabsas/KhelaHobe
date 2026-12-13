import api from "./api";

const superAdminService = {
  getVenues: async (params = {}) => {
    const response = await api.get("/super-admin/venues", { params });
    return response.data;
  },

  getVenueDetails: async (venueId) => {
    const response = await api.get(`/super-admin/venues/${venueId}`);
    return response.data;
  },

  approveVenue: async (venueId) => {
    const response = await api.patch(`/super-admin/venues/${venueId}/approve`);
    return response.data;
  },

  rejectVenue: async (venueId, rejectionReason) => {
    const response = await api.patch(`/super-admin/venues/${venueId}/reject`, { rejectionReason });
    return response.data;
  },

  suspendVenue: async (venueId) => {
    const response = await api.patch(`/super-admin/venues/${venueId}/suspend`);
    return response.data;
  },

  reactivateVenue: async (venueId) => {
    const response = await api.patch(`/super-admin/venues/${venueId}/reactivate`);
    return response.data;
  },

  getActivities: async (params = {}) => {
    const response = await api.get("/activities", { params });
    return response.data;
  },

  createActivity: async (activityData) => {
    const response = await api.post("/activities", activityData);
    return response.data;
  },

  updateActivity: async (activityId, name) => {
    const response = await api.patch(`/activities/${activityId}`, { name });
    return response.data;
  },

  deleteActivity: async (activityId) => {
    const response = await api.delete(`/activities/${activityId}`);
    return response.data;
  },

  getCategories: async (params = {}) => {
    const response = await api.get("/super-admin/categories", { params });
    return response.data;
  },

  createCategory: async (name) => {
    const response = await api.post("/categories", { name });
    return response.data;
  },

  updateCategory: async (categoryId, name) => {
    const response = await api.patch(`/categories/${categoryId}`, { name });
    return response.data;
  },

  deleteCategory: async (categoryId) => {
    const response = await api.delete(`/categories/${categoryId}`);
    return response.data;
  },

  getUsers: async (params = {}) => {
    const response = await api.get("/super-admin/users", { params });
    return response.data;
  },

  getUserDetails: async (userId) => {
    const response = await api.get(`/super-admin/users/${userId}`);
    return response.data;
  },

  suspendUser: async (userId) => {
    const response = await api.patch(`/super-admin/users/${userId}/suspend`);
    return response.data;
  },

  reactivateUser: async (userId) => {
    const response = await api.patch(`/super-admin/users/${userId}/reactivate`);
    return response.data;
  },
};

export default superAdminService;
