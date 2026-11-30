import express from "express";

import {
  getPublicVenuesController,
} from "../controllers/publicVenueController.js";

import {
  getPublicVenueDetailsController,
} from "../controllers/publicVenueDetailController.js";

const router = express.Router();

router.get("/venues", getPublicVenuesController);
router.get("/venues/:venueId", getPublicVenueDetailsController);

export default router;