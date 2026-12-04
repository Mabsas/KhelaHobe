
import api from "./api";

const venueService = {
  // Get all venues belonging to the logged-in owner
  getVenues: async () => {
    const response = await api.get("/owner/venues");
    return response.data;
  },

  // Get a single venue
  getVenueById: async (venueId) => {
    const response = await api.get(`/owner/venues/${venueId}`);
    return response.data;
  },

  // Create a new venue
  createVenue: async (venueData) => {
    const response = await api.post("/owner/venues", venueData);
    return response.data;
  },

  // Update an existing venue
  updateVenue: async (venueId, venueData) => {
    const response = await api.patch(
      `/owner/venues/${venueId}`,
      venueData
    );
    return response.data;
  },

  // Submit a venue for admin approval
  submitVenueForApproval: async (venueId) => {
    const response = await api.post(
      `/owner/venues/${venueId}/submit`
    );
    return response.data;
  },

    // Permanently delete a venue
  deleteVenue: async (venueId) => {
    const response = await api.delete(
      `/owner/venues/${venueId}`
    );
    return response.data;
  },
};

export default venueService;
