import express from "express";
import authenticateUser from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

import {
  getResourceAvailabilityController
} from "../controllers/availabilityController.js";

const router = express.Router();

router.get(
  "/venues/:venueId/resources/:resourceId/availability",
  authenticateUser,
  authorizeRoles("CUSTOMER"),
  getResourceAvailabilityController
);
export default router;