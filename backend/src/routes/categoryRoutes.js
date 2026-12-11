
import express from "express";

import authenticateUser from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

import {
  createCategoryController,
  getAllCategoriesController,
  updateCategoryController
} from "../controllers/categoryController.js";

const router = express.Router();

// Everyone can view categories
router.get(
  "/categories",
  getAllCategoriesController
);

// Only Super Admin can create categories
router.post(
  "/categories",
  authenticateUser,
  authorizeRoles("SUPER_ADMIN"),
  createCategoryController
);

// Only Super Admin can update categories
router.patch(
  "/categories/:categoryId",
  authenticateUser,
  authorizeRoles("SUPER_ADMIN"),
  updateCategoryController
);

export default router;
