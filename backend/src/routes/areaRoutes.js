
import express from "express";

import {
  createAreaController,
  getAllAreasController,
  updateAreaController
} from "../controllers/areaController.js";

import authenticateUser from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

const router = express.Router();

// Create a new Area
router.post(
  "/areas",
  authenticateUser,
  authorizeRoles("SUPER_ADMIN"),
  createAreaController
);

// Get all Areas
router.get(
  "/areas",
  authenticateUser,
  authorizeRoles("SUPER_ADMIN"),
  getAllAreasController
);

// Update an existing Area
router.patch(
  "/areas/:areaId",
  authenticateUser,
  authorizeRoles("SUPER_ADMIN"),
  updateAreaController
);

export default router;
