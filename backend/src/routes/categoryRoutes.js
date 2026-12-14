import express from "express";

import authenticateUser from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

import {
  createCategoryController,
  deleteCategoryController,
  getAllCategoriesController,
  getSuperAdminCategoriesController,
  updateCategoryController
} from "../controllers/categoryController.js";

const router = express.Router();

// Everyone can view categories
router.get(
  "/categories",
  getAllCategoriesController
);

// Only Super Admin can view the searchable, paginated category list
router.get(
  "/super-admin/categories",
  authenticateUser,
  authorizeRoles("SUPER_ADMIN"),
  getSuperAdminCategoriesController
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

// Only Super Admin can delete unused categories
router.delete(
  "/categories/:categoryId",
  authenticateUser,
  authorizeRoles("SUPER_ADMIN"),
  deleteCategoryController
);

export default router;
