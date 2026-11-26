
import express from "express";

import {
  getVenuesController,
  getVenueByIdController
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

export default router;
