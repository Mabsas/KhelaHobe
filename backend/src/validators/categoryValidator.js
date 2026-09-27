const validateCreateCategory = ({ name }) => {
  const errors = {};

  if (!name || typeof name !== "string" || name.trim() === "") {
    errors.name = "Category name is required";
  } else if (name.trim().length > 100) {
    errors.name = "Category name must not exceed 100 characters";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

const validateUpdateCategory = ({ name }) => {
  const errors = {};

  if (!name || typeof name !== "string" || name.trim() === "") {
    errors.name = "Category name is required";
  } else if (name.trim().length > 100) {
    errors.name = "Category name must not exceed 100 characters";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

export {
  validateCreateCategory,
  validateUpdateCategory
};