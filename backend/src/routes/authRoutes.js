import { Router } from "express";
import {
  registerUser,
  loginUser,
  getCurrentUser,
  updateCurrentUserProfile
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

export default router;