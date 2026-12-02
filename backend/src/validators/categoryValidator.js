
const ALLOWED_CATEGORIES = ["Indoor", "Outdoor"];

const validateCategoryName = (name) => {
  const errors = {};

  if (!name || typeof name !== "string" || name.trim() === "") {
    errors.name = "Category name is required";
  } else if (name.trim().length > 100) {
    errors.name = "Category name must not exceed 100 characters";
  } else if (
    !ALLOWED_CATEGORIES.includes(
      name.trim().toLowerCase() === "indoor"
        ? "Indoor"
        : name.trim().toLowerCase() === "outdoor"
          ? "Outdoor"
          : name.trim()
    )
  ) {
    errors.name = "Category must be either Indoor or Outdoor";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

const validateCreateCategory = ({ name }) => {
  return validateCategoryName(name);
};

const validateUpdateCategory = ({ name }) => {
  return validateCategoryName(name);
};

export {
  validateCreateCategory,
  validateUpdateCategory
};
