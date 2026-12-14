
import {
  validateReviewId,
  validateVenueId,
  validateCreateReview,
  validateUpdateReview,
  validateGetReviewsForModerationQuery
} from "../validators/reviewValidator.js";

import {
  createReview,
  getVenueReviews,
  getCustomerReview,
  updateCustomerReview,
  deleteCustomerReview,
  getReviewsForModeration,
  updateReviewModerationStatus,
  deleteReviewByAdmin
} from "../services/reviewService.js";

// Customer creates a review.
export const createReviewController = async (req, res, next) => {
  try {
    const venueValidation = validateVenueId(req.params.venueId);

    if (!venueValidation.isValid) {
      return res.status(400).json({
        success: false,
        message: "Invalid Venue ID",
        errors: venueValidation.errors
      });
    }

    const validation = validateCreateReview(req.body);

    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.errors
      });
    }

    const review = await createReview({
      userId: req.user.userId,
      venueId: Number(req.params.venueId),
      rating: req.body.rating,
      comment: req.body.comment
    });

    return res.status(201).json({
      success: true,
      message: "Review created successfully",
      data: review
    });
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "You have already reviewed this Venue"
      });
    }

    next(error);
  }
};

// Public: get visible reviews for a Venue.
export const getVenueReviewsController = async (req, res, next) => {
  try {
    const validation = validateVenueId(req.params.venueId);

    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: "Invalid Venue ID",
        errors: validation.errors
      });
    }

    const reviews = await getVenueReviews({
      venueId: Number(req.params.venueId)
    });

    return res.status(200).json({
      success: true,
      message: "Reviews retrieved successfully",
      data: reviews
    });
  } catch (error) {
    next(error);
  }
};

// Customer: get their own review for a Venue.
export const getCustomerReviewController = async (req, res, next) => {
  try {
    const validation = validateVenueId(req.params.venueId);

    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: "Invalid Venue ID",
        errors: validation.errors
      });
    }

    const review = await getCustomerReview({
      userId: req.user.userId,
      venueId: Number(req.params.venueId)
    });

    return res.status(200).json({
      success: true,
      message: "Your review retrieved successfully",
      data: review
    });
  } catch (error) {
    next(error);
  }
};

// Customer updates their own review.
export const updateCustomerReviewController = async (req, res, next) => {
  try {
    const idValidation = validateReviewId(req.params.reviewId);

    if (!idValidation.isValid) {
      return res.status(400).json({
        success: false,
        message: "Invalid Review ID",
        errors: idValidation.errors
      });
    }

    const validation = validateUpdateReview(req.body);

    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.errors
      });
    }

    const review = await updateCustomerReview({
      userId: req.user.userId,
      reviewId: Number(req.params.reviewId),
      rating: req.body.rating,
      comment: req.body.comment
    });

    return res.status(200).json({
      success: true,
      message: "Review updated successfully",
      data: review
    });
  } catch (error) {
    next(error);
  }
};

// Customer deletes their own review.
export const deleteCustomerReviewController = async (req, res, next) => {
  try {
    const validation = validateReviewId(req.params.reviewId);

    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: "Invalid Review ID",
        errors: validation.errors
      });
    }

    const result = await deleteCustomerReview({
      userId: req.user.userId,
      reviewId: Number(req.params.reviewId)
    });

    return res.status(200).json({
      success: true,
      message: "Review deleted successfully",
      data: result
    });
  } catch (error) {
    next(error);
  }
};

// Super Admin: get all reviews, including hidden reviews.
export const getReviewsForModerationController = async (req, res, next) => {
  try {
    const validation = validateGetReviewsForModerationQuery(req.query);

    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: "Invalid review filters",
        errors: validation.errors
      });
    }

    const result = await getReviewsForModeration(validation.data);

    return res.status(200).json({
      success: true,
      message: "Reviews retrieved successfully",
      data: result
    });
  } catch (error) {
    next(error);
  }
};

// Super Admin: hide a review.
export const hideReviewController = async (req, res, next) => {
  try {
    const validation = validateReviewId(req.params.reviewId);

    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: "Invalid Review ID",
        errors: validation.errors
      });
    }

    const review = await updateReviewModerationStatus({
      reviewId: Number(req.params.reviewId),
      status: "HIDDEN"
    });

    return res.status(200).json({
      success: true,
      message: "Review hidden successfully",
      data: review
    });
  } catch (error) {
    next(error);
  }
};

// Super Admin: restore a hidden review.
export const restoreReviewController = async (req, res, next) => {
  try {
    const validation = validateReviewId(req.params.reviewId);

    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: "Invalid Review ID",
        errors: validation.errors
      });
    }

    const review = await updateReviewModerationStatus({
      reviewId: Number(req.params.reviewId),
      status: "VISIBLE"
    });

    return res.status(200).json({
      success: true,
      message: "Review restored successfully",
      data: review
    });
  } catch (error) {
    next(error);
  }
};

export const deleteReviewByAdminController = async (req, res, next) => {
  try {
    const validation = validateReviewId(req.params.reviewId);

    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: "Invalid Review ID",
        errors: validation.errors
      });
    }

    const result = await deleteReviewByAdmin({
      reviewId: Number(req.params.reviewId)
    });

    return res.status(200).json({
      success: true,
      message: "Review permanently deleted successfully",
      data: result
    });
  } catch (error) {
    next(error);
  }
};
