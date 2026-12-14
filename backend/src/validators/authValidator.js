
const validateRegistrationInput = ({
  name,
  email,
  phone,
  password,
  role,
  presentAddress,
  permanentAddress
}) => {
  const errors = {};

  // Validate name
  if (!name || typeof name !== "string" || name.trim().length === 0) {
    errors.name = "Name is required";
  }

  // Validate email
  if (!email || typeof email !== "string") {
    errors.email = "Email is required";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = "Please provide a valid email address";
  }

  // Validate phone number
  if (!phone || typeof phone !== "string") {
    errors.phone = "Phone number is required";
  } else if (!/^01[3-9]\d{8}$/.test(phone)) {
    errors.phone = "Please provide a valid Bangladeshi phone number";
  }

  // Validate password
  if (!password || typeof password !== "string") {
    errors.password = "Password is required";
  } else if (password.length < 6) {
    errors.password = "Password must be at least 6 characters long";
  }

  // Validate role
  if (!role) {
    errors.role = "Please select an account type";
  } else if (!["CUSTOMER", "OWNER"].includes(role)) {
    errors.role = "Role must be CUSTOMER or OWNER";
  }

  // Validate addresses for Venue Owners only
  if (role === "OWNER") {
    if (
      !presentAddress ||
      typeof presentAddress !== "string" ||
      presentAddress.trim().length === 0
    ) {
      errors.presentAddress = "Present address is required";
    }

    if (
      !permanentAddress ||
      typeof permanentAddress !== "string" ||
      permanentAddress.trim().length === 0
    ) {
      errors.permanentAddress = "Permanent address is required";
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};


// Login validation
const validateLoginInput = ({ email, password }) => {
  const errors = {};

  // Validate email
  if (!email || typeof email !== "string") {
    errors.email = "Email is required";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = "Please provide a valid email address";
  }

  // Validate password
  if (!password || typeof password !== "string") {
    errors.password = "Password is required";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};


// *Validate profile update input*


const validateUpdateProfileInput = (data) => {
  const errors = {};

  const { name, phone } = data;

  // Validate name
  if (!name || typeof name !== "string" || name.trim().length === 0) {
    errors.name = "Name is required";
  }

  // Validate phone (optional)
  if (phone !== undefined && phone !== null && phone !== "") {
    if (typeof phone !== "string") {
      errors.phone = "Phone number must be a string";
    } else if (!/^01[3-9]\d{8}$/.test(phone)) {
      errors.phone = "Invalid phone number";
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

//* Validate change password input

const validateChangePasswordInput = (data) => {
  const errors = {};

  const {
    currentPassword,
    newPassword,
    confirmPassword
  } = data;

  // Validate current password
  if (
    !currentPassword ||
    typeof currentPassword !== "string"
  ) {
    errors.currentPassword = "Current password is required";
  }

  // Validate new password
  if (
    !newPassword ||
    typeof newPassword !== "string"
  ) {
    errors.newPassword = "New password is required";
  } else if (newPassword.length < 6) {
    errors.newPassword =
      "New password must be at least 6 characters long";
  }

  // Validate confirmation password
  if (
    !confirmPassword ||
    typeof confirmPassword !== "string"
  ) {
    errors.confirmPassword =
      "Password confirmation is required";
  } else if (newPassword !== confirmPassword) {
    errors.confirmPassword =
      "New password and confirmation password must match";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

const validateUpdateEmailInput = ({ newEmail, currentPassword }) => {
  const errors = {};
  if (!newEmail || typeof newEmail !== "string") {
    errors.newEmail = "New email address is required";
  } else if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(newEmail.trim())) {
    errors.newEmail = "Please provide a valid email address";
  }
  if (!currentPassword || typeof currentPassword !== "string") {
    errors.currentPassword = "Current password is required";
  }
  return { isValid: Object.keys(errors).length === 0, errors };
};

// * Validate account deactivation input *

const validateDeactivateAccountInput = (data) => {
  const errors = {};

  const { currentPassword } = data;

  // * Validate current password *

  if (
    !currentPassword ||
    typeof currentPassword !== "string"
  ) {
    errors.currentPassword = "Current password is required";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

// * Validate account reactivation input *

const validateReactivateAccountInput = (data) => {
  const errors = {};

  const { email, password } = data;

  // * Validate email *

  if (!email || typeof email !== "string") {
    errors.email = "Email is required";
  }

  // * Validate password *

  if (!password || typeof password !== "string") {
    errors.password = "Password is required";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

export {
  validateRegistrationInput,
  validateLoginInput,
  validateUpdateProfileInput,
  validateChangePasswordInput,
  validateUpdateEmailInput,
  validateDeactivateAccountInput,
  validateReactivateAccountInput
};