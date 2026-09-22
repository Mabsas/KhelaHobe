const validateRegistrationInput = ({ name, email, password }) => {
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

  // Validate password
  if (!password || typeof password !== "string") {
    errors.password = "Password is required";
  } else if (password.length < 6) {
    errors.password = "Password must be at least 6 characters long";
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

  const { name } = data;

  // *Validate name*

  if (!name || typeof name !== "string" || name.trim().length === 0) {
    errors.name = "Name is required";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

export {
  validateRegistrationInput,
  validateLoginInput,
  validateUpdateProfileInput
};