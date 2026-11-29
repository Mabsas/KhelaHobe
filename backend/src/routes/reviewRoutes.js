
import express from "express";

import authenticateUser from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

import {
  createReviewController,
  getVenueReviewsController,
  getCustomerReviewController,
  updateCustomerReviewController,
  deleteCustomerReviewController,
  getReviewsForModerationController,
  hideReviewController,
  restoreReviewController,
  deleteReviewByAdminController
} from "../controllers/reviewController.js";

const router = express.Router();

// Public: retrieve visible reviews for a Venue.
router.get(
  "/venues/:venueId/reviews",
  getVenueReviewsController
);

// Customer: create a review.
router.post(
  "/venues/:venueId/reviews",
  authenticateUser,
  authorizeRoles("CUSTOMER"),
  createReviewController
);

// Customer: retrieve their own review for a Venue.
router.get(
  "/venues/:venueId/reviews/mine",
  authenticateUser,
  authorizeRoles("CUSTOMER"),
  getCustomerReviewController
);

// Customer: update their own review.
router.patch(
  "/reviews/:reviewId",
  authenticateUser,
  authorizeRoles("CUSTOMER"),
  updateCustomerReviewController
);

// Customer: delete their own review.
router.delete(
  "/reviews/:reviewId",
  authenticateUser,
  authorizeRoles("CUSTOMER"),
  deleteCustomerReviewController
);

// Super Admin: retrieve all reviews for moderation.
router.get(
  "/super-admin/reviews",
  authenticateUser,
  authorizeRoles("SUPER_ADMIN"),
  getReviewsForModerationController
);

// Super Admin: hide a review.
router.patch(
  "/super-admin/reviews/:reviewId/hide",
  authenticateUser,
  authorizeRoles("SUPER_ADMIN"),
  hideReviewController
);

// Super Admin: restore a hidden review.
router.patch(
  "/super-admin/reviews/:reviewId/restore",
  authenticateUser,
  authorizeRoles("SUPER_ADMIN"),
  restoreReviewController
);


router.delete(
  "/super-admin/reviews/:reviewId",
  authenticateUser,
  authorizeRoles("SUPER_ADMIN"),
  deleteReviewByAdminController
);


export default router;
