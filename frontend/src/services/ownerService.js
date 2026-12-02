
import api from "./api";

const ownerService = {
  getVenues: async () => {
    const response = await api.get("/owner/venues");
    return response.data;
  },

  getBookings: async () => {
    const response = await api.get("/owner/bookings");
    return response.data;
  },

  getResources: async (venueId) => {
    const response = await api.get(`/owner/venues/${venueId}/resources`);
    return response.data;
  },

  verifyBookingPayment: async (bookingId) => {
    const response = await api.patch(
      `/owner/bookings/${bookingId}/verify-payment`,
      {}
    );
    return response.data;
  },

  rejectBookingPayment: async (bookingId) => {
    const response = await api.patch(
      `/owner/bookings/${bookingId}/reject-payment`,
      {}
    );
    return response.data;
  },
};

export default ownerService;
