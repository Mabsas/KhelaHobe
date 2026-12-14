import { Router } from "express";

import authenticateUser from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

import {
  getDashboardStatisticsController,
  suspendUserAccount,
  reactivateUserAccount,
  getAllUsersAccount,
  getUserDetailsController
} from "../controllers/superAdminController.js";

const router = Router();

// All Super Admin endpoints require an active authenticated Super Admin.
router.use(authenticateUser);
router.use(authorizeRoles("SUPER_ADMIN"));

router.get("/dashboard", getDashboardStatisticsController);

router.patch(
  "/users/:userId/suspend",
  suspendUserAccount
);

router.patch(
  "/users/:userId/reactivate",
  reactivateUserAccount
);

router.get(
  "/users/:userId",
  getUserDetailsController
);

router.get(
  "/users",
  getAllUsersAccount
);

export default router;
