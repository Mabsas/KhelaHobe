
import {
  validateCreateVenue
} from "../validators/venueValidator.js";

import {
  createVenue,
  getOwnerVenues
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

export {
  createVenueController,
  getOwnerVenuesController
};
