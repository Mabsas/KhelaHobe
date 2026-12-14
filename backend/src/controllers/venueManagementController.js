
import {
  getVenues,
  getVenueById,
  approveVenue,
  rejectVenue,
  suspendVenue,
  reactivateVenue
} from "../services/venueManagementService.js";

import {
  validateGetVenuesQuery,
  validateVenueId,
  validateRejectVenue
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

  const result = await getVenues(validation.value);

  return res.status(200).json({
    success: true,
    message: "Venues retrieved successfully",
    data: result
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


const approveVenueController = async (req, res) => {
  const validation = validateVenueId(req.params.venueId);

  if (!validation.isValid) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: validation.errors
    });
  }

  const venue = await approveVenue(req.params.venueId);

  return res.status(200).json({
    success: true,
    message: "Venue approved successfully",
    data: venue
  });
};


// Reject a Venue.
const rejectVenueController = async (req, res) => {
  const venueIdValidation = validateVenueId(req.params.venueId);

  if (!venueIdValidation.isValid) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: venueIdValidation.errors
    });
  }

  const bodyValidation = validateRejectVenue(req.body);

  if (!bodyValidation.isValid) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: bodyValidation.errors
    });
  }

  const venue = await rejectVenue(
    req.params.venueId,
    bodyValidation.rejectionReason
  );

  return res.status(200).json({
    success: true,
    message: "Venue rejected successfully",
    data: venue
  });
};


const suspendVenueController = async (req, res) => {
  const validation = validateVenueId(req.params.venueId);

  if (!validation.isValid) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: validation.errors
    });
  }

  const venue = await suspendVenue(req.params.venueId);

  return res.status(200).json({
    success: true,
    message: "Venue suspended successfully",
    data: venue
  });
};


const reactivateVenueController = async (req, res) => {
  const validation = validateVenueId(req.params.venueId);

  if (!validation.isValid) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: validation.errors
    });
  }

  const venue = await reactivateVenue(req.params.venueId);

  return res.status(200).json({
    success: true,
    message: "Venue reactivated successfully",
    data: venue
  });
};


export {
  getVenuesController,
  getVenueByIdController,
  approveVenueController,
  rejectVenueController,
  suspendVenueController,
  reactivateVenueController
};