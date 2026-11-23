
import express from "express";

import {
  getAreaRequestsController,
  approveAreaRequestController,
  rejectAreaRequestController
} from "../controllers/areaRequestManagementController.js";

import authenticateUser from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

const router = express.Router();

// All routes require authentication and SUPER_ADMIN access
router.use(authenticateUser);
router.use(authorizeRoles("SUPER_ADMIN"));

// Retrieve Area Requests
router.get(
  "/area-requests",
  getAreaRequestsController
);

// Approve an Area Request
router.patch(
  "/area-requests/:requestId/approve",
  approveAreaRequestController
);

// Reject an Area Request
router.patch(
  "/area-requests/:requestId/reject",
  rejectAreaRequestController
);

export default router;
