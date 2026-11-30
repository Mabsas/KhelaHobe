import express from "express";

import {
  getAllActivitiesController
} from "../controllers/activityController.js";

const router = express.Router();

// Public: Get all activities
router.get("/activities", getAllActivitiesController);

export default router;