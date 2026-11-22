
const validateCreateArea = ({
  districtId,
  name
}) => {
  const errors = {};

  if (
    !districtId ||
    !Number.isInteger(Number(districtId)) ||
    Number(districtId) <= 0
  ) {
    errors.districtId =
      "District ID must be a positive integer";
  }

  if (
    !name ||
    typeof name !== "string" ||
    name.trim() === ""
  ) {
    errors.name = "Area name is required";
  } else if (name.trim().length > 100) {
    errors.name =
      "Area name must not exceed 100 characters";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

const validateUpdateArea = ({ name }) => {
  const errors = {};

  if (
    !name ||
    typeof name !== "string" ||
    name.trim() === ""
  ) {
    errors.name = "Area name is required";
  } else if (name.trim().length > 100) {
    errors.name =
      "Area name must not exceed 100 characters";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

export {
  validateCreateArea,
  validateUpdateArea
};
