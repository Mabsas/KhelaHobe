
import express from "express";

import {
  createAreaRequestController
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

export default router;
