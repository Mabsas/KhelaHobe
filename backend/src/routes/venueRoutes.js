
import express from "express";

import authenticateUser from "../middleware/authMiddleware.js";

import {
  createVenueController,
  getOwnerVenuesController,
  getOwnerVenueByIdController,
  updateOwnerVenueController,
  submitVenueForApprovalController,
  deleteOwnerVenueController
} from "../controllers/venueController.js";

const router = express.Router();

// Only authenticated Owners can create Venue drafts.
router.post(
  "/venues",
  authenticateUser,
  (req, res, next) => {
    if (req.user.role !== "OWNER") {
      return res.status(403).json({
        success: false,
        message: "Only Owners can create Venues"
      });
    }

    next();
  },
  createVenueController
);

// Only authenticated Owners can retrieve their Venues.
router.get(
  "/venues",
  authenticateUser,
  (req, res, next) => {
    if (req.user.role !== "OWNER") {
      return res.status(403).json({
        success: false,
        message: "Only Owners can view their Venues"
      });
    }

    next();
  },
  getOwnerVenuesController
);

router.get(
  "/venues/:venueId",
  authenticateUser,
  (req, res, next) => {
    if (req.user.role !== "OWNER") {
      return res.status(403).json({
        success: false,
        message: "Only Owners can view their Venues"
      });
    }

    next();
  },
  getOwnerVenueByIdController
);


// Only authenticated Owners can update their Venues.
router.patch(
  "/venues/:venueId",
  authenticateUser,
  (req, res, next) => {
    if (req.user.role !== "OWNER") {
      return res.status(403).json({
        success: false,
        message: "Only Owners can update their Venues"
      });
    }

    next();
  },
  updateOwnerVenueController
);

// Only authenticated Owners can submit their Venues for approval.
router.post(
  "/venues/:venueId/submit",
  authenticateUser,
  (req, res, next) => {
    if (req.user.role !== "OWNER") {
      return res.status(403).json({
        success: false,
        message: "Only Owners can submit Venues for approval"
      });
    }

    next();
  },
  submitVenueForApprovalController
);

// Only authenticated Owners can permanently delete their Venues.
router.delete(
  "/venues/:venueId",
  authenticateUser,
  (req, res, next) => {
    if (req.user.role !== "OWNER") {
      return res.status(403).json({
        success: false,
        message: "Only Owners can delete their Venues"
      });
    }

    next();
  },
  deleteOwnerVenueController
);

export default router;
