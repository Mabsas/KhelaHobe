import registerUserService from "../services/authService.js";
import validateRegistrationInput from "../validators/authValidator.js";

const registerUser = async (req, res) => {
  try {
    // Validate the incoming registration data
    const validation = validateRegistrationInput(req.body);

    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.errors
      });
    }

    // Get validated registration data
    const { name, email, password } = req.body;

    // Call the registration service
    const user = await registerUserService({
      name,
      email,
      password
    });

    // Send a successful response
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

export default registerUser;