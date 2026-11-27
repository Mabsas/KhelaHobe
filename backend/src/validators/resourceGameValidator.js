
const validateResourceId = (resourceId) => {
  return (
    typeof resourceId === "string" &&
    /^[1-9]\d*$/.test(resourceId)
  );
};


const validateGameId = (gameId) => {
  return (
    typeof gameId === "string" &&
    /^[1-9]\d*$/.test(gameId)
  );
};


const validateAssignGames = ({ gameIds } = {}) => {
  const errors = {};

  // Game IDs must be provided as a non-empty array.
  if (!Array.isArray(gameIds) || gameIds.length === 0) {
    errors.gameIds = "At least one Game ID must be provided";
  } else {
    // Every Game ID must be a positive integer.
    if (
      gameIds.some(
        (id) =>
          !(
            typeof id === "string" &&
            /^[1-9]\d*$/.test(id)
          )
      )
    ) {
      errors.gameIds = "Every Game ID must be a valid positive integer";
    }

    // Duplicate IDs are not allowed in one request.
    if (new Set(gameIds).size !== gameIds.length) {
      errors.gameIds = "Duplicate Game IDs are not allowed";
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};


export {
  validateResourceId,
  validateGameId,
  validateAssignGames
};
