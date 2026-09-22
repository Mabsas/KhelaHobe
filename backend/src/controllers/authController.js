import {
  registerUser as registerUserService,
  loginUser as loginUserService
} from "../services/authService.js";
import {
  validateRegistrationInput,
  validateLoginInput
} from "../validators/authValidator.js";

// Registration controller
const registerUser = async (req, res, next) => {
  try {
    // Validate registration input
    const validation = validateRegistrationInput(req.body);

    if (!validation.isValid) {
      const error = new Error("Validation failed");
      error.statusCode = 400;
      error.errors = validation.errors;

      return next(error);
    }

    const { name, email, password } = req.body;

    // Call registration service
    const user = await registerUserService({
      name,
      email,
      password
    });

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: user
    });
  } catch (error) {
    next(error);
  }
};

// Login controller
const loginUser = async (req, res, next) => {
  try {
    // Validate login input
    const validation = validateLoginInput(req.body);

    if (!validation.isValid) {
      const error = new Error("Validation failed");
      error.statusCode = 400;
      error.errors = validation.errors;

      return next(error);
    }

    // Get login data from the request body
    const { email, password } = req.body;

    // Call login service
    const user = await loginUserService({
      email,
      password
    });

    res.status(200).json({
      success: true,
      message: "Login successful",
      data: user
    });
  } catch (error) {
    next(error);
  }
};

// Get currently authenticated user
const getCurrentUser = (req, res) => {
  res.status(200).json({
    success: true,
    message: "Authenticated user retrieved successfully",
    data: {
      userId: req.user.userId,
      role: req.user.role
    }
  });
};

export {
  registerUser,
  loginUser,
  getCurrentUser
};