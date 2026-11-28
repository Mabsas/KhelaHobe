
import express from "express";

import {
  getResourceAvailabilityController
} from "../controllers/availabilityController.js";

const router = express.Router();

router.get(
  "/venues/:venueId/resources/:resourceId/availability",
  getResourceAvailabilityController
);

export default router;
