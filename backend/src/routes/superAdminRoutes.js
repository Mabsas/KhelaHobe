import { Router } from "express";

import authenticateUser from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

import {
  suspendUserAccount,
  reactivateUserAccount,
  getAllUsersAccount
} from "../controllers/superAdminController.js";

import {
  getActivityRequestsController,
  approveActivityRequestController,
  rejectActivityRequestController
} from "../controllers/activityRequestManagementController.js";

const router = Router();

router.patch(
  "/users/:userId/suspend",
  authenticateUser,
  authorizeRoles("SUPER_ADMIN"),
  suspendUserAccount
);

router.patch(
  "/users/:userId/reactivate",
  authenticateUser,
  authorizeRoles("SUPER_ADMIN"),
  reactivateUserAccount
);

router.get(
  "/users",
  authenticateUser,
  authorizeRoles("SUPER_ADMIN"),
  getAllUsersAccount
);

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