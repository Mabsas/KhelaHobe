import express from "express";

import authenticateUser from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

import {
  createActivityController,
  getAllActivitiesController,
  getSuperAdminActivitiesController,
  updateActivityController
} from "../controllers/activityController.js";

const router = express.Router();

router.post(
  "/activities",
  authenticateUser,
  authorizeRoles("SUPER_ADMIN"),
  createActivityController
);

router.get(
  "/activities",
  authenticateUser,
  authorizeRoles("SUPER_ADMIN"),
  getSuperAdminActivitiesController
);

router.patch(
  "/activities/:activityId",
  authenticateUser,
  authorizeRoles("SUPER_ADMIN"),
  updateActivityController
);
export default router;