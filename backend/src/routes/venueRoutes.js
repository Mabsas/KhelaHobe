
import express from "express";

import authenticateUser from "../middleware/authMiddleware.js";

import {
  createVenueController,
  getOwnerVenuesController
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

export default router;
