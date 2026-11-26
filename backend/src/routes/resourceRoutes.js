
import express from "express";

import authenticateUser from "../middleware/authMiddleware.js";

import {
  createResourceController,
  getResourcesByVenueController,
  getResourceByIdController,
  updateResourceController,
  updateResourceStatusController,
  deleteResourceController
} from "../controllers/resourceController.js";


const router = express.Router();


// Create a Resource under an owned Venue.
router.post(
  "/venues/:venueId/resources",
  authenticateUser,
  (req, res, next) => {
    if (req.user.role !== "OWNER") {
      return res.status(403).json({
        success: false,
        message: "Access denied. Only Owners can manage Resources."
      });
    }

    next();
  },
  createResourceController
);

// Get all Resources belonging to an owned Venue.
router.get(
  "/venues/:venueId/resources",
  authenticateUser,
  (req, res, next) => {
    if (req.user.role !== "OWNER") {
      return res.status(403).json({
        success: false,
        message: "Access denied. Only Owners can manage Resources."
      });
    }

    next();
  },
  getResourcesByVenueController
);

// Get details of a specific Resource.
router.get(
  "/venues/:venueId/resources/:resourceId",
  authenticateUser,
  (req, res, next) => {
    if (req.user.role !== "OWNER") {
      return res.status(403).json({
        success: false,
        message: "Access denied. Only Owners can manage Resources."
      });
    }

    next();
  },
  getResourceByIdController
);

// Update a Resource.
router.patch(
  "/venues/:venueId/resources/:resourceId",
  authenticateUser,
  (req, res, next) => {
    if (req.user.role !== "OWNER") {
      return res.status(403).json({
        success: false,
        message: "Access denied. Only Owners can manage Resources."
      });
    }

    next();
  },
  updateResourceController
);

// Activate or deactivate a Resource.
router.patch(
  "/venues/:venueId/resources/:resourceId/status",
  authenticateUser,
  (req, res, next) => {
    if (req.user.role !== "OWNER") {
      return res.status(403).json({
        success: false,
        message: "Access denied. Only Owners can manage Resources."
      });
    }

    next();
  },
  updateResourceStatusController
);

// Delete a Resource.
router.delete(
  "/venues/:venueId/resources/:resourceId",
  authenticateUser,
  (req, res, next) => {
    if (req.user.role !== "OWNER") {
      return res.status(403).json({
        success: false,
        message: "Access denied. Only Owners can manage Resources."
      });
    }

    next();
  },
  deleteResourceController
);
export default router;
