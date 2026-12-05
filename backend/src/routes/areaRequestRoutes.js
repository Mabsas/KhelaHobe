
import express from "express";

import {
  createAreaRequestController,
  getOwnerAreaRequestsController
} from "../controllers/areaRequestController.js";

import authenticateUser from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

const router = express.Router();

// Submit a new Area Request
router.post(
  "/area-requests",
  authenticateUser,
  authorizeRoles("OWNER"),
  createAreaRequestController
);

// Get all Area Requests submitted by the logged-in Owner
router.get(
  "/area-requests",
  authenticateUser,
  authorizeRoles("OWNER"),
  getOwnerAreaRequestsController
);
export default router;
