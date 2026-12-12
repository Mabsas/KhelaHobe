import {
  createCategory,
  deleteCategory,
  getAllCategories,
  getSuperAdminCategories,
  updateCategory
} from "../services/categoryService.js";

import {
  validateCreateCategory,
  validateUpdateCategory
} from "../validators/categoryValidator.js";

const createCategoryController = async (req, res, next) => {
  try {
    const { name } = req.body;

    // 1. Validate request body
    const { isValid, errors } = validateCreateCategory({
      name
    });

    if (!isValid) {
      const error = new Error("Validation failed");
      error.statusCode = 400;
      error.errors = errors;
      throw error;
    }

    // 2. Call service
    const category = await createCategory({
      name
    });

    // 3. Send response
    res.status(201).json({
      success: true,
      message: "Category created successfully",
      category
    });
  } catch (error) {
    next(error);
  }
};

const getAllCategoriesController = async (req, res, next) => {
  try {
    // 1. Call service
    const categories = await getAllCategories();

    // 2. Send response
    res.status(200).json({
      success: true,
      message: "Categories retrieved successfully",
      categories
    });
  } catch (error) {
    next(error);
  }
};

const getSuperAdminCategoriesController = async (req, res, next) => {
  try {
    const page = Number(req.query.page ?? 1);
    const limit = Number(req.query.limit ?? 10);
    const search =
      typeof req.query.search === "string"
        ? req.query.search.trim()
        : "";

    const errors = {};

    if (!Number.isInteger(page) || page < 1) {
      errors.page = "Page must be a positive integer";
    }

    if (![10, 20, 50].includes(limit)) {
      errors.limit = "Limit must be one of 10, 20, or 50";
    }

    if (typeof req.query.search !== "undefined") {
      if (
        typeof req.query.search !== "string" ||
        search.length > 100
      ) {
        errors.search = "Search must be a string not exceeding 100 characters";
      }
    }

    if (Object.keys(errors).length > 0) {
      const error = new Error("Validation failed");
      error.statusCode = 400;
      error.errors = errors;
      throw error;
    }

    const data = await getSuperAdminCategories({
      page,
      limit,
      search
    });

    res.status(200).json({
      success: true,
      message: "Categories retrieved successfully",
      data
    });
  } catch (error) {
    next(error);
  }
};

const updateCategoryController = async (req, res, next) => {
  try {
    const { categoryId } = req.params;
    const { name } = req.body;

    // 1. Validate category ID
    if (
      !categoryId ||
      !Number.isInteger(Number(categoryId)) ||
      Number(categoryId) <= 0
    ) {
      const error = new Error("Category ID must be a positive integer");
      error.statusCode = 400;
      throw error;
    }

    // 2. Validate request body
    const { isValid, errors } = validateUpdateCategory({
      name
    });

    if (!isValid) {
      const error = new Error("Validation failed");
      error.statusCode = 400;
      error.errors = errors;
      throw error;
    }

    // 3. Call service
    const category = await updateCategory({
      categoryId,
      name
    });

    // 4. Send response
    res.status(200).json({
      success: true,
      message: "Category updated successfully",
      category
    });
  } catch (error) {
    next(error);
  }
};

const deleteCategoryController = async (req, res, next) => {
  try {
    const { categoryId } = req.params;

    if (
      !categoryId ||
      !Number.isInteger(Number(categoryId)) ||
      Number(categoryId) <= 0
    ) {
      const error = new Error("Category ID must be a positive integer");
      error.statusCode = 400;
      throw error;
    }

    const result = await deleteCategory({ categoryId });

    res.status(200).json({
      success: true,
      message: "Category deleted successfully",
      data: result
    });
  } catch (error) {
    next(error);
  }
};

export {
  createCategoryController,
  deleteCategoryController,
  getAllCategoriesController,
  getSuperAdminCategoriesController,
  updateCategoryController
};
