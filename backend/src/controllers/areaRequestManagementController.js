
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

// 1. Get Area Requests
const getAreaRequestsController = async (req, res, next) => {
  try {
    const validation = validateGetAreaRequestsQuery(req.query);

    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        errors: validation.errors
      });
    }

    const areaRequests = await getAreaRequests(validation.status);

    return res.status(200).json({
      success: true,
      count: areaRequests.length,
      areaRequests
    });
  } catch (error) {
    next(error);
  }
};

// 2. Approve an Area Request
const approveAreaRequestController = async (req, res, next) => {
  try {
    const idValidation = validateAreaRequestId({
      requestId: req.params.requestId
    });

    if (!idValidation.isValid) {
      return res.status(400).json({
        success: false,
        errors: idValidation.errors
      });
    }

    const bodyValidation = validateApproveAreaRequest(req.body);

    if (!bodyValidation.isValid) {
      return res.status(400).json({
        success: false,
        errors: bodyValidation.errors
      });
    }

    const result = await approveAreaRequest({
      requestId: Number(req.params.requestId),
      approvedName: req.body.approvedName
    });

    return res.status(200).json({
      success: true,
      message: "Area Request approved successfully",
      ...result
    });
  } catch (error) {
    next(error);
  }
};

// 3. Reject an Area Request
const rejectAreaRequestController = async (req, res, next) => {
  try {
    const idValidation = validateAreaRequestId({
      requestId: req.params.requestId
    });

    if (!idValidation.isValid) {
      return res.status(400).json({
        success: false,
        errors: idValidation.errors
      });
    }

    const bodyValidation = validateRejectAreaRequest(req.body);

    if (!bodyValidation.isValid) {
      return res.status(400).json({
        success: false,
        errors: bodyValidation.errors
      });
    }

    const areaRequest = await rejectAreaRequest({
      requestId: Number(req.params.requestId),
      rejectionReason: req.body.rejectionReason
    });

    return res.status(200).json({
      success: true,
      message: "Area Request rejected successfully",
      areaRequest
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
