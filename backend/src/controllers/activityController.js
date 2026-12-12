import {
  createActivity,
  getAllActivities,
  getSuperAdminActivities,
  updateActivity,
  deleteActivity
} from "../services/activityService.js";

import {
  validateCreateActivity,
  validateGetSuperAdminActivitiesQuery,
  validateUpdateActivity,
  validateActivityId
} from "../validators/activityValidator.js";

const createActivityController = async (req, res, next) => {
  try {
    const {
      categoryId,
      name
    } = req.body;

    // 1. Validate request data
    const { isValid, errors } = validateCreateActivity({
      categoryId,
      name
    });

    if (!isValid) {
      const error = new Error("Validation failed");
      error.statusCode = 400;
      error.errors = errors;
      throw error;
    }

    // 2. Create the Activity
    const activity = await createActivity({
      categoryId,
      name
    });

    // 3. Send response
    res.status(201).json({
      success: true,
      message: "Activity created successfully",
      activity
    });
  } catch (error) {
    next(error);
  }
};

const getAllActivitiesController = async (req, res, next) => {
  try {
    // 1. Get all Activities
    const activities = await getAllActivities();

    // 2. Send response
    res.status(200).json({
      success: true,
      message: "Activities retrieved successfully",
      activities
    });
  } catch (error) {
    next(error);
  }
};

const getSuperAdminActivitiesController = async (req, res, next) => {
  try {
    const { isValid, errors, value } =
      validateGetSuperAdminActivitiesQuery(req.query);

    if (!isValid) {
      const error = new Error("Validation failed");
      error.statusCode = 400;
      error.errors = errors;
      throw error;
    }

    const data = await getSuperAdminActivities(value);

    res.status(200).json({
      success: true,
      message: "Activities retrieved successfully",
      data
    });
  } catch (error) {
    next(error);
  }
};

const deleteActivityController = async (req, res, next) => {
  try {
    const { activityId } = req.params;
    const { isValid, errors } = validateActivityId(activityId);

    if (!isValid) {
      const error = new Error("Validation failed");
      error.statusCode = 400;
      error.errors = errors;
      throw error;
    }

    const activity = await deleteActivity(activityId);

    res.status(200).json({
      success: true,
      message: "Activity deleted successfully",
      activity
    });
  } catch (error) {
    next(error);
  }
};

const updateActivityController = async (req, res, next) => {
  try {
    const { activityId } = req.params;
    const { name } = req.body;

    // 1. Validate Activity ID
    if (
      !activityId ||
      !Number.isInteger(Number(activityId)) ||
      Number(activityId) <= 0
    ) {
      const error = new Error(
        "Activity ID must be a positive integer"
      );
      error.statusCode = 400;
      throw error;
    }

    // 2. Validate request body
    const { isValid, errors } = validateUpdateActivity({
      name
    });

    if (!isValid) {
      const error = new Error("Validation failed");
      error.statusCode = 400;
      error.errors = errors;
      throw error;
    }

    // 3. Update Activity
    const activity = await updateActivity({
      activityId,
      name
    });

    // 4. Send response
    res.status(200).json({
      success: true,
      message: "Activity updated successfully",
      activity
    });
  } catch (error) {
    next(error);
  }
};

export {
  createActivityController,
  getAllActivitiesController,
  getSuperAdminActivitiesController,
  updateActivityController,
  deleteActivityController
};