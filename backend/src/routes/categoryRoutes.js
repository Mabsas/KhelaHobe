import express from "express";

import authenticateUser from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

import {
  createCategoryController,
  getAllCategoriesController,
  updateCategoryController
} from "../controllers/categoryController.js";

const router = express.Router();

router.post(
  "/categories",
  authenticateUser,
  authorizeRoles("SUPER_ADMIN"),
  createCategoryController
);

router.get(
  "/categories",
  authenticateUser,
  authorizeRoles("SUPER_ADMIN"),
  getAllCategoriesController
);

router.patch(
  "/categories/:categoryId",
  authenticateUser,
  authorizeRoles("SUPER_ADMIN"),
  updateCategoryController
);

export default router;