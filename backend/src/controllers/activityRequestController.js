import { createActivityRequest } from "../services/activityRequestService.js";
import { validateCreateActivityRequest } from "../validators/activityRequestValidator.js";

const createActivityRequestController = async (req, res, next) => {
  try {
    const {
      categoryId,
      requestedName,
      verificationDescription
    } = req.body;

    // 1. Validate request body
    const { isValid, errors } = validateCreateActivityRequest({
      categoryId,
      requestedName,
      verificationDescription
    });

    if (!isValid) {
      const error = new Error("Validation failed");
      error.statusCode = 400;
      error.errors = errors;
      throw error;
    }

    // 2. Get the Owner's ID from the authenticated JWT
    const ownerId = req.user.userId;

    // 3. Call the service
    const activityRequest = await createActivityRequest({
      ownerId,
      categoryId,
      requestedName,
      verificationDescription
    });

    // 4. Send response
    res.status(201).json({
      success: true,
      message: "Activity request submitted successfully",
      activityRequest
    });
  } catch (error) {
    next(error);
  }
};

export {
  createActivityRequestController
};