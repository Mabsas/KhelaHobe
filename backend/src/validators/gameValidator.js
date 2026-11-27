
const validateCreateGame = ({ name, description } = {}) => {
  const errors = {};

  // Game name: required.
  if (typeof name !== "string" || name.trim() === "") {
    errors.name = "Game name is required";
  }

  // Description: optional.
  if (
    description !== undefined &&
    description !== null &&
    typeof description !== "string"
  ) {
    errors.description = "Description must be a string or null";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};


const validateGameId = (gameId) => {
  return (
    typeof gameId === "string" &&
    /^[1-9]\d*$/.test(gameId)
  );
};


const validateUpdateGame = (data = {}) => {
  const errors = {};

  const allowedFields = [
    "name",
    "description"
  ];

  // Reject empty request bodies.
  if (Object.keys(data).length === 0) {
    errors.body = "At least one field must be provided";
  }

  // Reject unsupported fields.
  for (const field of Object.keys(data)) {
    if (!allowedFields.includes(field)) {
      errors[field] = "This field cannot be updated";
    }
  }

  // Validate name if provided.
  if (data.name !== undefined) {
    if (
      typeof data.name !== "string" ||
      data.name.trim() === ""
    ) {
      errors.name = "Game name cannot be empty";
    }
  }

  // Validate description if provided.
  if (
    data.description !== undefined &&
    data.description !== null &&
    typeof data.description !== "string"
  ) {
    errors.description = "Description must be a string or null";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};


export {
  validateCreateGame,
  validateUpdateGame,
  validateGameId
};
