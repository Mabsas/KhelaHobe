const validateCreateArea = ({ districtId, name }) => {
  const errors = {};

  if (
    districtId === undefined ||
    districtId === null ||
    !/^[1-9]\\d*$/.test(String(districtId))
  ) {
    errors.districtId = "District ID must be a positive integer";
  }

  if (typeof name !== "string" || name.trim() === "") {
    errors.name = "Area name is required";
  } else if (name.trim().length > 100) {
    errors.name = "Area name must not exceed 100 characters";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    value: {
      districtId: Number(districtId),
      name: typeof name === "string" ? name.trim() : name
    }
  };
};

const validateUpdateArea = ({ name }) => {
  const errors = {};

  if (typeof name !== "string" || name.trim() === "") {
    errors.name = "Area name is required";
  } else if (name.trim().length > 100) {
    errors.name = "Area name must not exceed 100 characters";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    value: {
      name: typeof name === "string" ? name.trim() : name
    }
  };
};

const validateGetSuperAdminAreasQuery = (query = {}) => {
  const errors = {};

  const page = query.page === undefined ? 1 : Number(query.page);
  const limit = query.limit === undefined ? 10 : Number(query.limit);
  const search = query.search === undefined
    ? ""
    : String(query.search).trim();
  const districtId = query.districtId === undefined
    ? undefined
    : String(query.districtId);
  const divisionId = query.divisionId === undefined
    ? undefined
    : String(query.divisionId);
  const sortBy = query.sortBy === undefined
    ? "name"
    : String(query.sortBy);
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

  if (districtId !== undefined && !/^[1-9]\\d*$/.test(districtId)) {
    errors.districtId = "District ID must be a positive integer";
  }

  if (divisionId !== undefined && !/^[1-9]\\d*$/.test(divisionId)) {
    errors.divisionId = "Division ID must be a positive integer";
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
    value: {
      page,
      limit,
      search,
      districtId,
      divisionId,
      sortBy,
      sortOrder
    }
  };
};

export {
  validateCreateArea,
  validateUpdateArea,
  validateGetSuperAdminAreasQuery
};
