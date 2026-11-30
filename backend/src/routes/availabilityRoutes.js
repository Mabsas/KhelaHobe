import express from "express";
import authenticateUser from "../middleware/authMiddleware.js";

import {
  getResourceAvailabilityController
} from "../controllers/availabilityController.js";

const router = express.Router();

router.get(
  "/venues/:venueId/resources/:resourceId/availability",
  authenticateUser,
  getResourceAvailabilityController
);

export default router;