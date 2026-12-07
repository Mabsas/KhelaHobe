
import api from "./api";

const reviewService = {
    // Get the customer's review for a specific venue
    getMyReview: async (venueId) => {
        const response = await api.get(
            `/venues/${venueId}/reviews/mine`
        );
        return response.data;
    },

    // Submit a review for a venue
    createReview: async (venueId, reviewData) => {
        const response = await api.post(
            `/venues/${venueId}/reviews`,
            reviewData
        );
        return response.data;
    },

    // Update an existing review
    updateReview: async (reviewId, reviewData) => {
        const response = await api.patch(
            `/reviews/${reviewId}`,
            reviewData
        );
        return response.data;
    },

    // Delete an existing review
    deleteReview: async (reviewId) => {
        const response = await api.delete(
            `/reviews/${reviewId}`
        );
        return response.data;
    },
};

export default reviewService;
