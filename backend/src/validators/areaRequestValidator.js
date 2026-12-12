const validateCreateAreaRequest = ({
  districtId,
  requestedName,
  verificationDescription
}) => {
  const errors = {};

  if (
    districtId === undefined ||
    districtId === null ||
    !/^[1-9]\d*$/.test(String(districtId)) ||
    !Number.isSafeInteger(Number(districtId))
  ) {
    errors.districtId = "District ID must be a positive integer";
  }

  if (
    typeof requestedName !== "string" ||
    requestedName.trim() === ""
  ) {
    errors.requestedName = "Requested Area name is required";
  } else if (requestedName.trim().length > 100) {
    errors.requestedName = "Requested Area name must not exceed 100 characters";
  }

  if (
    typeof verificationDescription !== "string" ||
    verificationDescription.trim() === ""
  ) {
    errors.verificationDescription = "Verification description is required";
  } else if (verificationDescription.trim().length > 1000) {
    errors.verificationDescription = "Verification description must not exceed 1000 characters";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

const validateGetAreaRequestsQuery = ({
  status,
  page,
  limit,
  search,
  districtId,
  divisionId,
  sortBy,
  sortOrder
}) => {
  const errors = {};
  const allowedStatuses = ["PENDING", "APPROVED", "REJECTED", "ALL"];
  const normalizedStatus = status ? String(status).trim().toUpperCase() : "PENDING";

  const parsedPage = page === undefined ? 1 : Number(page);
  const parsedLimit = limit === undefined ? 10 : Number(limit);
  const normalizedSearch = search === undefined ? "" : String(search).trim();
  const normalizedSortBy = sortBy === undefined ? "created_at" : String(sortBy).trim();
  const normalizedSortOrder = sortOrder === undefined ? "DESC" : String(sortOrder).trim().toUpperCase();

  if (!allowedStatuses.includes(normalizedStatus)) {
    errors.status = "Status must be PENDING, APPROVED, REJECTED, or ALL";
  }

  if (!Number.isSafeInteger(parsedPage) || parsedPage < 1) {
    errors.page = "Page must be a positive integer";
  }

  if (![10, 20, 50].includes(parsedLimit)) {
    errors.limit = "Limit must be 10, 20, or 50";
  }

  if (normalizedSearch.length > 100) {
    errors.search = "Search must not exceed 100 characters";
  }

  const validateOptionalId = (value, field) => {
    if (
      value !== undefined &&
      (!/^[1-9]\d*$/.test(String(value)) || !Number.isSafeInteger(Number(value)))
    ) {
      errors[field] = `${field} must be a positive integer`;
    }
  };

  validateOptionalId(districtId, "districtId");
  validateOptionalId(divisionId, "divisionId");

  if (!["created_at", "updated_at", "requested_name"].includes(normalizedSortBy)) {
    errors.sortBy = "sortBy must be created_at, updated_at, or requested_name";
  }

  if (!["ASC", "DESC"].includes(normalizedSortOrder)) {
    errors.sortOrder = "sortOrder must be ASC or DESC";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    status: normalizedStatus,
    value: {
      status: normalizedStatus,
      page: parsedPage,
      limit: parsedLimit,
      search: normalizedSearch,
      districtId: districtId === undefined ? undefined : Number(districtId),
      divisionId: divisionId === undefined ? undefined : Number(divisionId),
      sortBy: normalizedSortBy,
      sortOrder: normalizedSortOrder
    },
    errors
  };
};

const validateAreaRequestId = ({ requestId }) => {
  const errors = {};

  if (
    !/^[1-9]\d*$/.test(String(requestId ?? "")) ||
    !Number.isSafeInteger(Number(requestId))
  ) {
    errors.requestId = "Area Request ID must be a positive integer";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

const validateApproveAreaRequest = ({ approvedName }) => {
  const errors = {};

  if (approvedName !== undefined) {
    if (typeof approvedName !== "string" || approvedName.trim() === "") {
      errors.approvedName = "Approved Area name must be a non-empty string";
    } else if (approvedName.trim().length > 100) {
      errors.approvedName = "Approved Area name must not exceed 100 characters";
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

const validateRejectAreaRequest = ({ rejectionReason }) => {
  const errors = {};

  if (
    typeof rejectionReason !== "string" ||
    rejectionReason.trim() === ""
  ) {
    errors.rejectionReason = "Rejection reason is required";
  } else if (rejectionReason.trim().length > 1000) {
    errors.rejectionReason = "Rejection reason must not exceed 1000 characters";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

export {
  validateCreateAreaRequest,
  validateGetAreaRequestsQuery,
  validateAreaRequestId,
  validateApproveAreaRequest,
  validateRejectAreaRequest
};
