
import {
  getVenues,
  getVenueById
} from "../services/venueManagementService.js";

import {
  validateGetVenuesQuery,
  validateVenueId
} from "../validators/venueManagementValidator.js";


// 1. Get all submitted/reviewed Venues by status.
const getVenuesController = async (req, res) => {
  const validation = validateGetVenuesQuery(req.query);

  if (!validation.isValid) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: validation.errors
    });
  }

  const venues = await getVenues(validation.status);

  return res.status(200).json({
    success: true,
    count: venues.length,
    data: venues
  });
};


// 2. Get complete details of one Venue.
const getVenueByIdController = async (req, res) => {
  const validation = validateVenueId(req.params.venueId);

  if (!validation.isValid) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: validation.errors
    });
  }

  const venue = await getVenueById(req.params.venueId);

  return res.status(200).json({
    success: true,
    data: venue
  });
};


export {
  getVenuesController,
  getVenueByIdController
};
