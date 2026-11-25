
import {
  getActivityRequests,
  approveActivityRequest,
  rejectActivityRequest
} from "../services/activityRequestManagementService.js";

import {
  validateGetActivityRequestsQuery,
  validateActivityRequestId,
  validateApproveActivityRequest,
  validateRejectActivityRequest
} from "../validators/activityRequestValidator.js";

// 1. Get Activity Requests
const getActivityRequestsController = async (req, res, next) => {
  try {
    const validation = validateGetActivityRequestsQuery(req.query);

    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.errors
      });
    }

    const activityRequests = await getActivityRequests(validation.status);

    return res.status(200).json({
      success: true,
      count: activityRequests.length,
      data: activityRequests
    });

  } catch (error) {
    next(error);
  }
};

// 2. Approve Activity Request
const approveActivityRequestController = async (req, res, next) => {
  try {
    const idValidation = validateActivityRequestId(req.params.requestId);

    if (!idValidation.isValid) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: idValidation.errors
      });
    }

    const bodyValidation = validateApproveActivityRequest(req.body);

    if (!bodyValidation.isValid) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: bodyValidation.errors
      });
    }

    const result = await approveActivityRequest({
      requestId: req.params.requestId,
      approvedName: req.body.approvedName
    });

    return res.status(200).json({
      success: true,
      message: "Activity request approved successfully",
      data: result
    });

  } catch (error) {
    next(error);
  }
};

// 3. Reject Activity Request
const rejectActivityRequestController = async (req, res, next) => {
  try {
    const idValidation = validateActivityRequestId(req.params.requestId);

    if (!idValidation.isValid) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: idValidation.errors
      });
    }

    const bodyValidation = validateRejectActivityRequest(req.body);

    if (!bodyValidation.isValid) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: bodyValidation.errors
      });
    }

    const activityRequest = await rejectActivityRequest({
      requestId: req.params.requestId,
      rejectionReason: req.body.rejectionReason
    });

    return res.status(200).json({
      success: true,
      message: "Activity request rejected successfully",
      data: activityRequest
    });

  } catch (error) {
    next(error);
  }
};

export {
  getActivityRequestsController,
  approveActivityRequestController,
  rejectActivityRequestController
};
