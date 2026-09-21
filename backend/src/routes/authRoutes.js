import { Router } from "express";
import {
  registerUser,
  loginUser,
  getCurrentUser
} from "../controllers/authController.js";
import authenticateUser from "../middleware/authMiddleware.js";

const router = Router();

// Registration endpoint
router.post("/register", registerUser);

// Login endpoint
router.post("/login", loginUser);

// Protected route: requires a valid JWT token
router.get("/me", authenticateUser, getCurrentUser);

export default router;