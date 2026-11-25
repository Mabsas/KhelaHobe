
import express from "express";
import authenticateUser from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

import {
  getActivityRequestsController,
  approveActivityRequestController,
  rejectActivityRequestController
} from "../controllers/activityRequestManagementController.js";

const router = express.Router();

// Activity Request Management
router.get(
  "/activity-requests",
  authenticateUser,
  authorizeRoles("SUPER_ADMIN"),
  getActivityRequestsController
);

router.patch(
  "/activity-requests/:requestId/approve",
  authenticateUser,
  authorizeRoles("SUPER_ADMIN"),
  approveActivityRequestController
);

router.patch(
  "/activity-requests/:requestId/reject",
  authenticateUser,
  authorizeRoles("SUPER_ADMIN"),
  rejectActivityRequestController
);

export default router;
