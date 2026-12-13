const validateGetVenuesQuery = (query = {}) => {
  const errors = {};

  const page = query.page === undefined ? 1 : Number(query.page);
  const limit = query.limit === undefined ? 10 : Number(query.limit);
  const search = query.search === undefined ? "" : String(query.search).trim();
  const status = query.status === undefined
    ? "PENDING_APPROVAL"
    : String(query.status).toUpperCase();
  const divisionId = query.divisionId === undefined ? undefined : String(query.divisionId);
  const districtId = query.districtId === undefined ? undefined : String(query.districtId);
  const areaId = query.areaId === undefined ? undefined : String(query.areaId);
  const sortBy = query.sortBy === undefined ? "created_at" : String(query.sortBy);
  const sortOrder = query.sortOrder === undefined
    ? "DESC"
    : String(query.sortOrder).toUpperCase();

  const allowedStatuses = [
    "PENDING_APPROVAL",
    "APPROVED",
    "REJECTED",
    "SUSPENDED",
    "ALL"
  ];
  const allowedLimits = [10, 20, 50];
  const allowedSortFields = ["name", "created_at", "updated_at"];

  if (!Number.isInteger(page) || page < 1) {
    errors.page = "Page must be a positive integer";
  }

  if (!allowedLimits.includes(limit)) {
    errors.limit = "Limit must be 10, 20, or 50";
  }

  if (search.length > 100) {
    errors.search = "Search must not exceed 100 characters";
  }

  if (!allowedStatuses.includes(status)) {
    errors.status =
      "Status must be PENDING_APPROVAL, APPROVED, REJECTED, SUSPENDED, or ALL";
  }

  for (const [field, value] of [
    ["divisionId", divisionId],
    ["districtId", districtId],
    ["areaId", areaId]
  ]) {
    if (value !== undefined && !/^[1-9]\d*$/.test(value)) {
      errors[field] = `${field} must be a positive integer`;
    }
  }

  if (!allowedSortFields.includes(sortBy)) {
    errors.sortBy = "Sort field must be name, created_at, or updated_at";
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
      status,
      divisionId,
      districtId,
      areaId,
      sortBy,
      sortOrder
    }
  };
};


const validateVenueId = (venueId) => {
  const errors = {};

  if (!venueId || !/^[1-9]\d*$/.test(venueId)) {
    errors.venueId = "Venue ID must be a positive integer";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};


const validateRejectVenue = (body = {}) => {
  const errors = {};

  const { rejectionReason } = body;

  if (
    typeof rejectionReason !== "string" ||
    !rejectionReason.trim()
  ) {
    errors.rejectionReason = "Rejection reason is required";
  } else if (rejectionReason.trim().length > 1000) {
    errors.rejectionReason = "Rejection reason must not exceed 1000 characters";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    rejectionReason: rejectionReason?.trim()
  };
};

export {
  validateGetVenuesQuery,
  validateVenueId,
  validateRejectVenue
};