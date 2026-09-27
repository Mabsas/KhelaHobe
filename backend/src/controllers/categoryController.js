import {
  createCategory,
  getAllCategories,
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
export {
  createCategoryController,
  getAllCategoriesController,
  updateCategoryController
};