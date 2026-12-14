import { Router } from "express";
import {
  registerUser,
  loginUser,
  getCurrentUser,
  updateCurrentUserProfile,
  updateCurrentUserEmail,
  changeCurrentUserPassword,
  deactivateCurrentUser,
  reactivateUserAccount
} from "../controllers/authController.js";
import authenticateUser from "../middleware/authMiddleware.js";

const router = Router();

// Registration endpoint
router.post("/register", registerUser);

// Login endpoint
router.post("/login", loginUser);

// Protected route: requires a valid JWT token
router.get("/me", authenticateUser, getCurrentUser);
router.patch("/me", authenticateUser, updateCurrentUserProfile);
router.patch("/change-email", authenticateUser, updateCurrentUserEmail);

router.patch(
  "/change-password",
  authenticateUser,
  changeCurrentUserPassword
);

router.patch(
  "/deactivate",
  authenticateUser,
  deactivateCurrentUser
);

router.post(
  "/reactivate",
  reactivateUserAccount
);

export default router;