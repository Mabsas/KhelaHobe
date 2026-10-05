const validateCreateActivityRequest = ({
  categoryId,
  requestedName,
  verificationDescription
}) => {
  const errors = {};

  if (
    !categoryId ||
    !Number.isInteger(Number(categoryId)) ||
    Number(categoryId) <= 0
  ) {
    errors.categoryId = "Category ID must be a positive integer";
  }

  if (!requestedName || requestedName.trim() === "") {
    errors.requestedName = "Requested activity name is required";
  } else if (requestedName.trim().length > 100) {
    errors.requestedName =
      "Requested activity name must not exceed 100 characters";
  }

  if (
    !verificationDescription ||
    verificationDescription.trim() === ""
  ) {
    errors.verificationDescription =
      "Verification description is required";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

export {
  validateCreateActivityRequest
};