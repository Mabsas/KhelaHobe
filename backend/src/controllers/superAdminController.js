import {
  getDashboardStatistics,
  suspendUser,
  reactivateUser,
  getAllUsers,
  getUserDetails
} from "../services/superAdminService.js";
import { validateUserId, validateGetAllUsersQuery } from "../validators/superAdminValidator.js";

const getDashboardStatisticsController = async (req, res, next) => {
  try {
    const statistics = await getDashboardStatistics();

    return res.status(200).json({
      success: true,
      message: "Dashboard statistics retrieved successfully",
      data: statistics
    });
  } catch (error) {
    next(error);
  }
};

const suspendUserAccount = async (req, res, next) => {
  try {
    // 1. Validate the user ID from the URL
    const { isValid, errors } = validateUserId(req.params.userId);

    if (!isValid) {
      const error = new Error("Validation failed");
      error.statusCode = 400;
      error.errors = errors;
      throw error;
    }

    // 2. Suspend the target user
    const user = await suspendUser(req.params.userId);

    // 3. Send successful response
    res.status(200).json({
      success: true,
      message: "User suspended successfully",
      user
    });
  } catch (error) {
    next(error);
  }
};

const reactivateUserAccount = async (req, res, next) => {
  try {
    const { isValid, errors } = validateUserId(req.params.userId);

    if (!isValid) {
      const error = new Error("Validation failed");
      error.statusCode = 400;
      error.errors = errors;
      throw error;
    }

    const user = await reactivateUser(req.params.userId);

    res.status(200).json({
      success: true,
      message: "User reactivated successfully",
      user
    });
  } catch (error) {
    next(error);
  }
};

const getUserDetailsController = async (req, res, next) => {
  try {
    const { isValid, errors } = validateUserId(req.params.userId);

    if (!isValid) {
      const error = new Error("Validation failed");
      error.statusCode = 400;
      error.errors = errors;
      throw error;
    }

    const result = await getUserDetails(req.params.userId);

    return res.status(200).json({
      success: true,
      message: "User details retrieved successfully",
      data: result
    });
  } catch (error) {
    next(error);
  }
};

const getAllUsersAccount = async (req, res, next) => {
  try {
    const { isValid, errors, value } = validateGetAllUsersQuery(req.query);

    if (!isValid) {
      const error = new Error("Invalid user list query parameters");
      error.statusCode = 400;
      error.errors = errors;
      throw error;
    }

    const result = await getAllUsers(value);

    res.status(200).json({
      success: true,
      message: "Users retrieved successfully",
      data: result
    });
  } catch (error) {
    next(error);
  }
};

export {
  getDashboardStatisticsController,
  suspendUserAccount,
  reactivateUserAccount,
  getAllUsersAccount,
  getUserDetailsController
};
