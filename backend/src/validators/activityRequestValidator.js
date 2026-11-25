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


const validateGetActivityRequestsQuery = (query) => {
  const errors = {};

  const status = (query.status || "PENDING").toUpperCase();

  if (!["PENDING", "APPROVED", "REJECTED", "ALL"].includes(status)) {
    errors.status =
      "Status must be PENDING, APPROVED, REJECTED, or ALL";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    status
  };
};

const validateActivityRequestId = (requestId) => {
  const errors = {};

  if (
    !requestId ||
    !/^[1-9]\d*$/.test(requestId)
  ) {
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