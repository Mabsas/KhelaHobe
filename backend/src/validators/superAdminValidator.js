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

const validateGetAllUsersQuery = (query) => {
  const errors = {};
  const allowedRoles = ["CUSTOMER", "OWNER", "SUPER_ADMIN"];
  const allowedStatuses = ["ACTIVE", "SUSPENDED", "DEACTIVATED"];
  const allowedSortFields = ["id", "name", "email", "created_at"];
  const allowedLimits = [10, 20, 50];

  const page = query.page === undefined ? 1 : Number(query.page);
  const limit = query.limit === undefined ? 10 : Number(query.limit);
  const search = query.search === undefined ? "" : String(query.search).trim();
  const role = query.role === undefined ? undefined : String(query.role).toUpperCase();
  const status = query.status === undefined ? undefined : String(query.status).toUpperCase();
  const sortBy = query.sortBy === undefined ? "created_at" : String(query.sortBy);
  const sortOrder = query.sortOrder === undefined
    ? "DESC"
    : String(query.sortOrder).toUpperCase();

  if (!Number.isInteger(page) || page < 1) {
    errors.page = "Page must be a positive integer";
  }

  if (!allowedLimits.includes(limit)) {
    errors.limit = "Limit must be 10, 20, or 50";
  }

  if (search.length > 100) {
    errors.search = "Search must not exceed 100 characters";
  }

  if (role && !allowedRoles.includes(role)) {
    errors.role = "Role must be CUSTOMER, OWNER, or SUPER_ADMIN";
  }

  if (status && !allowedStatuses.includes(status)) {
    errors.status = "Status must be ACTIVE, SUSPENDED, or DEACTIVATED";
  }

  if (!allowedSortFields.includes(sortBy)) {
    errors.sortBy = "Sort field must be id, name, email, or created_at";
  }

  if (!["ASC", "DESC"].includes(sortOrder)) {
    errors.sortOrder = "Sort order must be ASC or DESC";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    value: {
      page,
      limit,
      search,
      role,
      status,
      sortBy,
      sortOrder
    }
  };
};

export {
  validateUserId,
  validateGetAllUsersQuery
};
