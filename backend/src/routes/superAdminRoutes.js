import { Router } from "express";

import authenticateUser from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

import {
  suspendUserAccount,
  reactivateUserAccount
} from "../controllers/superAdminController.js";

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

export default router;