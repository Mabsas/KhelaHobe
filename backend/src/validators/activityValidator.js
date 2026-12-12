const validateActivityId = (activityId) => {
  const isValid = activityId !== undefined && /^[1-9]\\d*$/.test(String(activityId));
  return {
    isValid,
    errors: isValid ? {} : { activityId: "Activity ID must be a positive integer" }
  };
};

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

const validateGetSuperAdminActivitiesQuery = (query = {}) => {
  const errors = {};

  const page = query.page === undefined ? 1 : Number(query.page);
  const limit = query.limit === undefined ? 10 : Number(query.limit);
  const search = query.search === undefined ? "" : String(query.search).trim();
  const categoryId = query.categoryId === undefined
    ? undefined
    : String(query.categoryId);
  const sortBy = query.sortBy === undefined ? "name" : String(query.sortBy);
  const sortOrder = query.sortOrder === undefined
    ? "ASC"
    : String(query.sortOrder).toUpperCase();

  if (!Number.isInteger(page) || page < 1) {
    errors.page = "Page must be a positive integer";
  }

  if (![10, 20, 50].includes(limit)) {
    errors.limit = "Limit must be 10, 20, or 50";
  }

  if (search.length > 100) {
    errors.search = "Search must not exceed 100 characters";
  }

  if (categoryId !== undefined && !/^[1-9]\d*$/.test(categoryId)) {
    errors.categoryId = "Category ID must be a positive integer";
  }

  if (!["name", "created_at", "updated_at"].includes(sortBy)) {
    errors.sortBy = "Sort field must be name, created_at, or updated_at";
  }

  if (!["ASC", "DESC"].includes(sortOrder)) {
    errors.sortOrder = "Sort order must be ASC or DESC";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    value: { page, limit, search, categoryId, sortBy, sortOrder }
  };
};

export {
  validateActivityId,
  validateCreateActivity,
  validateGetSuperAdminActivitiesQuery,
  validateUpdateActivity
};