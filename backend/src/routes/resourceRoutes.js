
import express from "express";

import authenticateUser from "../middleware/authMiddleware.js";

import {
  createResourceController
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


export default router;
