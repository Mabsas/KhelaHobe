import express from "express";

import authenticateUser from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

import {
  createActivityRequestController
} from "../controllers/activityRequestController.js";

const router = express.Router();

router.post(
  "/activity-requests",
  authenticateUser,
  authorizeRoles("OWNER"),
  createActivityRequestController
);

export default router;