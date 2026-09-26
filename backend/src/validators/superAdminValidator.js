const validateUserId = (userId) => {
  const errors = {};

  if (!userId) {
    errors.userId = "User ID is required";
  } else if (!Number.isInteger(Number(userId)) || Number(userId) <= 0) {
    errors.userId = "Invalid User ID";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

export {
  validateUserId
};