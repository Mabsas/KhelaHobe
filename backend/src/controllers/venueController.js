
import {
  validateCreateVenue,
  validateUpdateVenue
} from "../validators/venueValidator.js";

import {
  createVenue,
  getOwnerVenues,
  getOwnerVenueById,
  updateOwnerVenue,
  submitVenueForApproval,
  deleteOwnerVenue
} from "../services/venueService.js";

const createVenueController = async (req, res, next) => {
  try {
    const validation = validateCreateVenue(req.body);

    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.errors
      });
    }

    const venue = await createVenue({
      ownerId: req.user.userId,
      activityIds: req.body.activityIds,
      activityId: req.body.activityId,
      activityRequestId: req.body.activityRequestId,
      areaId: req.body.areaId,
      areaRequestId: req.body.areaRequestId,
      name: req.body.name,
      description: req.body.description,
      fullAddress: req.body.fullAddress,
      phone: req.body.phone,
      slotDurationMinutes: req.body.slotDurationMinutes
    });
    

    return res.status(201).json({
      success: true,
      message: "Venue draft created successfully",
      data: venue
    });
  } catch (error) {
    next(error);
  }
};

const getOwnerVenuesController = async (req, res, next) => {
  try {
    const venues = await getOwnerVenues(req.user.userId);

    return res.status(200).json({
      success: true,
      message: "Owner venues retrieved successfully",
      data: venues
    });
  } catch (error) {
    next(error);
  }
};


const getOwnerVenueByIdController = async (req, res, next) => {
  try {
    const venue = await getOwnerVenueById(
      req.user.userId,
      req.params.venueId
    );

    return res.status(200).json({
      success: true,
      message: "Venue details retrieved successfully",
      data: venue
    });
  } catch (error) {
    next(error);
  }
};


const updateOwnerVenueController = async (req, res, next) => {
  try {
    const validation = validateUpdateVenue(req.body);

    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.errors
      });
    }

    const allowedFields = [
      "activityIds",
      "activityId",
      "activityRequestId",
      "areaId",
      "areaRequestId",
      "name",
      "description",
      "fullAddress",
      "phone",
      "slotDurationMinutes"
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        updates[field] = req.body[field];
      }
    }

    const venue = await updateOwnerVenue(
      req.user.userId,
      req.params.venueId,
      updates
    );

    return res.status(200).json({
      success: true,
      message: "Venue updated successfully",
      data: venue
    });

  } catch (error) {
    next(error);
  }
};

const submitVenueForApprovalController = async (req, res, next) => {
  try {
    const { venueId } = req.params;

    if (!/^[1-9]\d*$/.test(venueId)) {
      return res.status(400).json({
        success: false,
        message: "Venue ID must be a positive integer"
      });
    }

    const venue = await submitVenueForApproval(
      req.user.userId,
      venueId
    );

    return res.status(200).json({
      success: true,
      message: "Venue submitted for approval successfully",
      data: venue
    });
  } catch (error) {
    next(error);
  }
};

const deleteOwnerVenueController = async (req, res, next) => {
  try {
    const { venueId } = req.params;

    if (!/^[1-9]\d*$/.test(venueId)) {
      return res.status(400).json({
        success: false,
        message: "Venue ID must be a positive integer"
      });
    }

    const deletedVenue = await deleteOwnerVenue(
      req.user.userId,
      venueId
    );

    return res.status(200).json({
      success: true,
      message: "Venue deleted successfully",
      data: deletedVenue
    });

  } catch (error) {
    next(error);
  }
};
export {
  createVenueController,
  getOwnerVenuesController,
  getOwnerVenueByIdController,
  updateOwnerVenueController,
  submitVenueForApprovalController,
  deleteOwnerVenueController
};
