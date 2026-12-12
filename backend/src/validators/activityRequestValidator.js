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

  if (
    typeof requestedName !== "string" ||
    requestedName.trim() === ""
  ) {
    errors.requestedName = "Requested activity name is required";
  } else if (requestedName.trim().length > 100) {
    errors.requestedName =
      "Requested activity name must not exceed 100 characters";
  }

  if (
    typeof verificationDescription !== "string" ||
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

const validateGetActivityRequestsQuery = (query = {}) => {
  const errors = {};
  const status = String(query.status || "PENDING").trim().toUpperCase();

  if (!["PENDING", "APPROVED", "REJECTED", "ALL"].includes(status)) {
    errors.status =
      "Status must be PENDING, APPROVED, REJECTED, or ALL";
  }

  const page = query.page === undefined ? 1 : Number(query.page);
  const limit = query.limit === undefined ? 10 : Number(query.limit);

  if (!Number.isInteger(page) || page <= 0) {
    errors.page = "Page must be a positive integer";
  }

  if (![10, 20, 50].includes(limit)) {
    errors.limit = "Limit must be 10, 20, or 50";
  }

  let search;
  if (query.search !== undefined) {
    if (typeof query.search !== "string" || query.search.trim().length > 100) {
      errors.search = "Search must be a string not exceeding 100 characters";
    } else {
      search = query.search.trim();
    }
  }

  let categoryId;
  if (query.categoryId !== undefined) {
    if (
      !/^[1-9]\\d*$/.test(String(query.categoryId))
    ) {
      errors.categoryId = "Category ID must be a positive integer";
    } else {
      categoryId = Number(query.categoryId);
    }
  }

  const sortBy = query.sortBy || "created_at";
  const allowedSortFields = ["requested_name", "created_at", "updated_at"];

  if (!allowedSortFields.includes(sortBy)) {
    errors.sortBy =
      "Sort by must be requested_name, created_at, or updated_at";
  }

  const sortOrder = String(query.sortOrder || "DESC").toUpperCase();

  if (!["ASC", "DESC"].includes(sortOrder)) {
    errors.sortOrder = "Sort order must be ASC or DESC";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    value: {
      status,
      page,
      limit,
      search,
      categoryId,
      sortBy,
      sortOrder
    }
  };
};

const validateActivityRequestId = (requestId) => {
  const errors = {};

  if (!requestId || !/^[1-9]\\d*$/.test(requestId)) {
    errors.requestId = "Activity Request ID must be a positive integer";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

const validateApproveActivityRequest = ({ approvedName } = {}) => {
  const errors = {};

  if (approvedName !== undefined) {
    if (typeof approvedName !== "string" || approvedName.trim() === "") {
      errors.approvedName = "Approved name cannot be empty";
    } else if (approvedName.trim().length > 100) {
      errors.approvedName = "Approved name must not exceed 100 characters";
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

const validateRejectActivityRequest = ({ rejectionReason } = {}) => {
  const errors = {};

  if (
    typeof rejectionReason !== "string" ||
    rejectionReason.trim() === ""
  ) {
    errors.rejectionReason = "Rejection reason is required";
  } else if (rejectionReason.trim().length > 1000) {
    errors.rejectionReason =
      "Rejection reason must not exceed 1000 characters";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

export {
  validateCreateActivityRequest,
  validateGetActivityRequestsQuery,
  validateActivityRequestId,
  validateApproveActivityRequest,
  validateRejectActivityRequest
};
