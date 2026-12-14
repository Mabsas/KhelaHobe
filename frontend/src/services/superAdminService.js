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
    const response = await api.get("/super-admin/activities", { params });
    return response.data;
  },

  createActivity: async (activityData) => {
    const response = await api.post("/super-admin/activities", activityData);
    return response.data;
  },

  updateActivity: async (activityId, name) => {
    const response = await api.patch(`/super-admin/activities/${activityId}`, { name });
    return response.data;
  },

  deleteActivity: async (activityId) => {
    const response = await api.delete(`/super-admin/activities/${activityId}`);
    return response.data;
  },

  getAreas: async (params = {}) => {
    const response = await api.get("/super-admin/areas", { params });
    return response.data;
  },

  createArea: async (areaData) => {
    const response = await api.post("/super-admin/areas", areaData);
    return response.data;
  },

  updateArea: async (areaId, name) => {
    const response = await api.patch(`/super-admin/areas/${areaId}`, { name });
    return response.data;
  },

  getAreaRequests: async (params = {}) => {
    const response = await api.get("/super-admin/area-requests", { params });
    return response.data;
  },

  getActivityRequests: async (params = {}) => {
    const response = await api.get("/super-admin/activity-requests", { params });
    return response.data;
  },

  getReviews: async (params = {}) => {
    const response = await api.get("/super-admin/reviews", { params });
    return response.data;
  },

  hideReview: async (reviewId) => {
    const response = await api.patch(`/super-admin/reviews/${reviewId}/hide`);
    return response.data;
  },

  restoreReview: async (reviewId) => {
    const response = await api.patch(`/super-admin/reviews/${reviewId}/restore`);
    return response.data;
  },

  deleteReview: async (reviewId) => {
    const response = await api.delete(`/super-admin/reviews/${reviewId}`);
    return response.data;
  },

  approveActivityRequest: async (requestId, approvedName) => {
    const response = await api.patch(`/super-admin/activity-requests/${requestId}/approve`, { approvedName });
    return response.data;
  },

  rejectActivityRequest: async (requestId, rejectionReason) => {
    const response = await api.patch(`/super-admin/activity-requests/${requestId}/reject`, { rejectionReason });
    return response.data;
  },

  approveAreaRequest: async (requestId, approvedName) => {
    const response = await api.patch(`/super-admin/area-requests/${requestId}/approve`, { approvedName });
    return response.data;
  },

  rejectAreaRequest: async (requestId, rejectionReason) => {
    const response = await api.patch(`/super-admin/area-requests/${requestId}/reject`, { rejectionReason });
    return response.data;
  },

  getDivisions: async () => {
    const response = await api.get("/locations/divisions");
    return response.data;
  },

  getDistricts: async (divisionId) => {
    const response = await api.get("/locations/districts", { params: { divisionId } });
    return response.data;
  },

  getCategories: async (params = {}) => {
    const response = await api.get("/super-admin/categories", { params });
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
