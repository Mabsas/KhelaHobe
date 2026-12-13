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
