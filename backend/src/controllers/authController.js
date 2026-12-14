import {
  registerUser as registerUserService,
  loginUser as loginUserService,
  getCurrentUser as getCurrentUserService,
  updateCurrentUserName as updateCurrentUserNameService,
  updateCurrentUserEmail as updateCurrentUserEmailService,
  changeCurrentUserPassword as changeCurrentUserPasswordService,
  deactivateCurrentUser as deactivateCurrentUserService,
  reactivateUser
} from "../services/authService.js";
import {
  validateRegistrationInput,
  validateLoginInput,
  validateUpdateProfileInput,
  validateChangePasswordInput,
  validateUpdateEmailInput,
  validateDeactivateAccountInput,
  validateReactivateAccountInput
} from "../validators/authValidator.js";

// Registration controller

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

    const {
      name,
      email,
      phone,
      password,
      role,
      presentAddress,
      permanentAddress
    } = req.body;

    // Call registration service
    const user = await registerUserService({
      name,
      email,
      phone,
      password,
      role,
      presentAddress,
      permanentAddress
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

// *Get currently authenticated user*

const getCurrentUser = async (req, res, next) => {
  try {
    // *1. Get the authenticated user's ID from the JWT*

    const userId = req.user.userId;

    // *2. Call profile service*

    const user = await getCurrentUserService(userId);

    // *3. Return the user's profile*

    res.status(200).json({
      success: true,
      message: "Authenticated user retrieved successfully",
      data: user
    });
  } catch (error) {
    // *4. Forward errors to centralized error middleware*

    next(error);
  }
};

//* Update current user's profile

const updateCurrentUserProfile = async (req, res, next) => {
  try {
    const validation = validateUpdateProfileInput(req.body);

    if (!validation.isValid) {
      const error = new Error("Validation failed");
      error.statusCode = 400;
      error.errors = validation.errors;
      return next(error);
    }

    const userId = req.user.userId;
    const { name, phone } = req.body;

    const user = await updateCurrentUserNameService(
      userId,
      name,
      phone
    );;

    res.status(200).json({
      success: true,
      message: "User profile updated successfully",
      data: user
    });
  } catch (error) {
    next(error);
  }
};

// Update the authenticated user's email address.
const updateCurrentUserEmail = async (req, res, next) => {
  try {
    const validation = validateUpdateEmailInput(req.body);

    if (!validation.isValid) {
      const error = new Error("Validation failed");
      error.statusCode = 400;
      error.errors = validation.errors;
      return next(error);
    }

    const { newEmail, currentPassword } = req.body;
    const user = await updateCurrentUserEmailService(
      req.user.userId,
      newEmail,
      currentPassword
    );

    res.status(200).json({
      success: true,
      message: "Email address updated successfully",
      data: user
    });
  } catch (error) {
    next(error);
  }
};

//* Change current user's password

const changeCurrentUserPassword = async (req, res, next) => {
  try {
    const validation = validateChangePasswordInput(req.body);

    if (!validation.isValid) {
      const error = new Error("Validation failed");
      error.statusCode = 400;
      error.errors = validation.errors;
      return next(error);
    }

    const userId = req.user.userId;

    const {
      currentPassword,
      newPassword
    } = req.body;

    await changeCurrentUserPasswordService(
      userId,
      currentPassword,
      newPassword
    );

    res.status(200).json({
      success: true,
      message: "Password changed successfully"
    });
  } catch (error) {
    next(error);
  }
};


// *Deactivate current user account*

const deactivateCurrentUser = async (req, res, next) => {
  try {
    // *1. Validate request body*

    const { isValid, errors } = validateDeactivateAccountInput(req.body);

    if (!isValid) {
      const error = new Error("Validation failed");
      error.statusCode = 400;
      error.errors = errors;
      throw error;
    }

    // *2. Get authenticated user ID from JWT*

    const userId = req.user.userId;

    // *3. Get current password from request body*

    const { currentPassword } = req.body;

    // *4. Call service*

    const user = await deactivateCurrentUserService(
      userId,
      currentPassword
    );

    // *5. Send success response*

    res.status(200).json({
      success: true,
      message: "Account deactivated successfully",
      user
    });
  } catch (error) {
    next(error);
  }
};

// *Reactivate user account*

const reactivateUserAccount = async (req, res, next) => {
  try {
    // *1. Validate request body*

    const { isValid, errors } = validateReactivateAccountInput(
      req.body
    );

    if (!isValid) {
      const error = new Error("Validation failed");
      error.statusCode = 400;
      error.errors = errors;
      throw error;
    }

    // *2. Get email and password from request body*

    const { email, password } = req.body;

    // *3. Call service*

    const user = await reactivateUser(
      email,
      password
    );

    // *4. Send success response*

    res.status(200).json({
      success: true,
      message: "Account reactivated successfully",
      user
    });
  } catch (error) {
    next(error);
  }
};

export {
  registerUser,
  loginUser,
  getCurrentUser,
  updateCurrentUserProfile,
  updateCurrentUserEmail,
  changeCurrentUserPassword,
  deactivateCurrentUser,
  reactivateUserAccount
};