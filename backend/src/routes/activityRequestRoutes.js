import express from "express";

import authenticateUser from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

import {
  createActivityRequestController,
  getPendingActivityRequestsController,
  getOwnerActivityRequestsController
} from "../controllers/activityRequestController.js";

const router = express.Router();

router.post(
  "/activity-requests",
  authenticateUser,
  authorizeRoles("OWNER"),
  createActivityRequestController
);

router.get(
  "/activity-requests",
  authenticateUser,
  authorizeRoles("OWNER"),
  getPendingActivityRequestsController
);

router.get(
  "/activity-requests",
  authenticateUser,
  authorizeRoles("OWNER"),
  getOwnerActivityRequestsController
);

export default router;