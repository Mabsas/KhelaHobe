
import {
  validateCreateAreaRequest
} from "../validators/areaRequestValidator.js";

import {
  createAreaRequest,
  getOwnerAreaRequests
} from "../services/areaRequestService.js";

// POST /api/v1/owner/area-requests
const createAreaRequestController = async (req, res, next) => {
  try {
    const {
      districtId,
      requestedName,
      verificationDescription
    } = req.body;

    // 1. Validate the request body
    const validation = validateCreateAreaRequest({
      districtId,
      requestedName,
      verificationDescription
    });

    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.errors
      });
    }

    // 2. Get the authenticated Owner's ID
   const requestedBy = req.user.userId;

    // 3. Create the Area Request
    const areaRequest = await createAreaRequest({
      requestedBy,
      districtId: Number(districtId),
      requestedName,
      verificationDescription
    });

    return res.status(201).json({
      success: true,
      message: "Area request submitted successfully",
      areaRequest
    });
  } catch (error) {
    next(error);
  }
};
// GET /api/v1/owner/area-requests
const getOwnerAreaRequestsController = async (req, res, next) => {
  try {
    const ownerId = req.user.userId;

    const areaRequests = await getOwnerAreaRequests(ownerId);

    return res.status(200).json({
      success: true,
      message: "Your area requests retrieved successfully",
      count: areaRequests.length,
      areaRequests
    });
  } catch (error) {
    next(error);
  }
};

export {
  createAreaRequestController,
  getOwnerAreaRequestsController
};
