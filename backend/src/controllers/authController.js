import {
  registerUser as registerUserService,
  loginUser as loginUserService
} from "../services/authService.js";
import validateRegistrationInput from "../validators/authValidator.js";

// Registration controller
const registerUser = async (req, res) => {
  try {
    // Validate registration input
    const validation = validateRegistrationInput(req.body);

    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.errors
      });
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
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Something went wrong"
    });
  }
};

// Login controller
const loginUser = async (req, res) => {
  try {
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
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Something went wrong"
    });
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