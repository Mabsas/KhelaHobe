import { Router } from "express";

import authenticateUser from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

import {
  customerTest,
  adminTest
} from "../controllers/testController.js";

const router = Router();

// CUSTOMER-only endpoint
router.get(
  "/customer",
  authenticateUser,
  authorizeRoles("CUSTOMER"),
  customerTest
);

// SUPER_ADMIN-only endpoint
router.get(
  "/admin",
  authenticateUser,
  authorizeRoles("SUPER_ADMIN"),
  adminTest
);

export default router;