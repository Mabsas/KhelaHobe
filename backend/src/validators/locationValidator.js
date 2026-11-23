
const validateLocationId = (id, fieldName) => {
  const errors = {};

  if (
    id === undefined ||
    id === null ||
    String(id).trim() === "" ||
    !Number.isInteger(Number(id)) ||
    Number(id) <= 0
  ) {
    errors[fieldName] =
      `${fieldName} must be a positive integer`;
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

export {
  validateLocationId
};
