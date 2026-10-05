const validateCreateActivity = ({
  categoryId,
  name
}) => {
  const errors = {};

  if (
    !categoryId ||
    !Number.isInteger(Number(categoryId)) ||
    Number(categoryId) <= 0
  ) {
    errors.categoryId =
      "Category ID must be a positive integer";
  }

  if (
    !name ||
    typeof name !== "string" ||
    name.trim() === ""
  ) {
    errors.name = "Activity name is required";
  } else if (name.trim().length > 100) {
    errors.name =
      "Activity name must not exceed 100 characters";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};


const validateUpdateActivity = ({
  name
}) => {
  const errors = {};

  if (
    !name ||
    typeof name !== "string" ||
    name.trim() === ""
  ) {
    errors.name = "Activity name is required";
  } else if (name.trim().length > 100) {
    errors.name =
      "Activity name must not exceed 100 characters";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

export {
  validateCreateActivity,
  validateUpdateActivity
};