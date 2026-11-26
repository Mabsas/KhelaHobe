
import express from "express";

import {
  getVenuesController,
  getVenueByIdController,
  approveVenueController,
  rejectVenueController,
  suspendVenueController,
  reactivateVenueController
} from "../controllers/venueManagementController.js";

import authenticateUser from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

const router = express.Router();

// Authentication and authorization
router.use(authenticateUser);
router.use(authorizeRoles("SUPER_ADMIN"));

// GET all submitted/reviewed venues
router.get("/venues", getVenuesController);

// GET one venue's details
router.get("/venues/:venueId", getVenueByIdController);

// Approve a Venue
router.patch(
  "/venues/:venueId/approve",
  approveVenueController
);

// Reject a Venue
router.patch(
  "/venues/:venueId/reject",
  rejectVenueController
);

// Suspend an approved Venue
router.patch(
  "/venues/:venueId/suspend",
  suspendVenueController
);

// Reactivate a suspended Venue
router.patch(
  "/venues/:venueId/reactivate",
  reactivateVenueController
);

export default router;
