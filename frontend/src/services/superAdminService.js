import api from "./api";

const superAdminService = {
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
