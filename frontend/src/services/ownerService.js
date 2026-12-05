
import api from "./api";

const ownerService = {
    getVenues: async () => {
        const response = await api.get("/owner/venues");
        return response.data;
    },


    // Operating Hours
    getOperatingHours: async (venueId) => {
        const response = await api.get(
            `/owner/venues/${venueId}/operating-hours`
        );
        return response.data;
    },

    saveOperatingHours: async (venueId, hoursData) => {
        const response = await api.put(
            `/owner/venues/${venueId}/operating-hours`,
            hoursData
        );
        return response.data;
    },

    deleteOperatingHours: async (venueId, dayOfWeek) => {
        const response = await api.delete(
            `/owner/venues/${venueId}/operating-hours/${dayOfWeek}`
        );
        return response.data;
    },
    getBlockedSlots: async (venueId) => {
        const response = await api.get(`/owner/venues/${venueId}/blocked-slots`);
        return response.data;
    },

    createBlockedSlot: async (venueId, blockedSlotData) => {
        const response = await api.post(
            `/owner/venues/${venueId}/blocked-slots`,
            blockedSlotData
        );
        return response.data;
    },

    deleteBlockedSlot: async (venueId, blockedSlotId) => {
        const response = await api.delete(
            `/owner/venues/${venueId}/blocked-slots/${blockedSlotId}`
        );
        return response.data;
    },

    getBookings: async () => {
        const response = await api.get("/owner/bookings");
        return response.data;
    },

    getVenueReviews: async (venueId) => {
        const response = await api.get(`/venues/${venueId}/reviews`);
        return response.data;
    },
    getResources: async (venueId) => {
        const response = await api.get(`/owner/venues/${venueId}/resources`);
        return response.data;
    },
    createResource: async (venueId, resourceData) => {
        const response = await api.post(
            `/owner/venues/${venueId}/resources`,
            resourceData
        );
        return response.data;
    },

    updateResource: async (venueId, resourceId, resourceData) => {
        const response = await api.patch(
            `/owner/venues/${venueId}/resources/${resourceId}`,
            resourceData
        );
        return response.data;
    },

    updateResourceStatus: async (venueId, resourceId, status) => {
        const response = await api.patch(
            `/owner/venues/${venueId}/resources/${resourceId}/status`,
            { status }
        );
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

    getGames: async () => {
        const response = await api.get("/owner/games");
        return response.data;
    },

    createGame: async (gameData) => {
        const response = await api.post("/owner/games", gameData);
        return response.data;
    },

    updateGame: async (gameId, gameData) => {
        const response = await api.patch(
            `/owner/games/${gameId}`,
            gameData
        );
        return response.data;
    },

    deleteGame: async (gameId) => {
        const response = await api.delete(`/owner/games/${gameId}`);
        return response.data;
    },

    // Resource Images
    getResourceImages: async (venueId, resourceId) => {
        const response = await api.get(
            `/owner/venues/${venueId}/resources/${resourceId}/images`
        );
        return response.data;
    },

    uploadResourceImage: async (venueId, resourceId, imageFile) => {
        const formData = new FormData();
        formData.append("image", imageFile);

        const response = await api.post(
            `/owner/venues/${venueId}/resources/${resourceId}/images`,
            formData,
            {
                headers: {
                    "Content-Type": "multipart/form-data",
                },
            }
        );

        return response.data;
    },

    setPrimaryResourceImage: async (venueId, resourceId, imageId) => {
        const response = await api.patch(
            `/owner/venues/${venueId}/resources/${resourceId}/images/${imageId}/primary`
        );
        return response.data;
    },

    deleteResourceImage: async (venueId, resourceId, imageId) => {
        const response = await api.delete(
            `/owner/venues/${venueId}/resources/${resourceId}/images/${imageId}`
        );
        return response.data;
    },

    // Venue Image
    getVenueImage: async (venueId) => {
        const response = await api.get(
            `/owner/venues/${venueId}/image`
        );
        return response.data;
    },

    uploadVenueImage: async (venueId, imageFile) => {
        const formData = new FormData();
        formData.append("image", imageFile);

        const response = await api.post(
            `/owner/venues/${venueId}/image`,
            formData,
            {
                headers: {
                    "Content-Type": "multipart/form-data",
                },
            }
        );

        return response.data;
    },

    deleteVenueImage: async (venueId) => {
        const response = await api.delete(
            `/owner/venues/${venueId}/image`
        );
        return response.data;
    },

    getResourceGames: async (venueId, resourceId) => {
        const response = await api.get(
            `/owner/venues/${venueId}/resources/${resourceId}/games`
        );
        return response.data;
    },

    assignGamesToResource: async (venueId, resourceId, gameIds) => {
        const response = await api.post(
            `/owner/venues/${venueId}/resources/${resourceId}/games`,
            { gameIds }
        );
        return response.data;
    },

    removeGameFromResource: async (venueId, resourceId, gameId) => {
        const response = await api.delete(
            `/owner/venues/${venueId}/resources/${resourceId}/games/${gameId}`
        );
        return response.data;
    },
};

export default ownerService;
