import {
  validateGetAreaRequestsQuery,
  validateAreaRequestId,
  validateApproveAreaRequest,
  validateRejectAreaRequest
} from "../validators/areaRequestValidator.js";

import {
  getAreaRequests,
  approveAreaRequest,
  rejectAreaRequest
} from "../services/areaRequestManagementService.js";

const getAreaRequestsController = async (req, res, next) => {
  try {
    const validation = validateGetAreaRequestsQuery(req.query);

    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: "Invalid area request query parameters",
        errors: validation.errors
      });
    }

    const result = await getAreaRequests(validation.value);

    return res.status(200).json({
      success: true,
      message: "Area requests retrieved successfully",
      data: result
    });
  } catch (error) {
    next(error);
  }
};

const approveAreaRequestController = async (req, res, next) => {
  try {
    const idValidation = validateAreaRequestId({
      requestId: req.params.requestId
    });

    if (!idValidation.isValid) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: idValidation.errors
      });
    }

    const bodyValidation = validateApproveAreaRequest(req.body);

    if (!bodyValidation.isValid) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: bodyValidation.errors
      });
    }

    const result = await approveAreaRequest({
      requestId: Number(req.params.requestId),
      approvedName: req.body.approvedName
    });

    return res.status(200).json({
      success: true,
      message: "Area request approved successfully",
      data: result
    });
  } catch (error) {
    next(error);
  }
};

const rejectAreaRequestController = async (req, res, next) => {
  try {
    const idValidation = validateAreaRequestId({
      requestId: req.params.requestId
    });

    if (!idValidation.isValid) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: idValidation.errors
      });
    }

    const bodyValidation = validateRejectAreaRequest(req.body);

    if (!bodyValidation.isValid) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: bodyValidation.errors
      });
    }

    const areaRequest = await rejectAreaRequest({
      requestId: Number(req.params.requestId),
      rejectionReason: req.body.rejectionReason
    });

    return res.status(200).json({
      success: true,
      message: "Area request rejected successfully",
      data: areaRequest
    });
  } catch (error) {
    next(error);
  }
};

export {
  getAreaRequestsController,
  approveAreaRequestController,
  rejectAreaRequestController
};
