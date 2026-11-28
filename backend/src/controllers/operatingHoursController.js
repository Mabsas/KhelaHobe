import {
  validateDayOfWeek,
  validateOperatingHours
} from "../validators/operatingHoursValidator.js";

import { validateVenueId } from "../validators/resourceValidator.js";

import {
  saveOperatingHours,
  getOperatingHours,
  getOperatingHoursByDay,
  deleteOperatingHours
} from "../services/operatingHoursService.js";


// Save or update operating hours for one day.
const saveOperatingHoursController = async (req, res, next) => {
  try {
    const { venueId } = req.params;

    if (!validateVenueId(venueId)) {
     const error = new Error("Invalid Venue ID");
     error.statusCode = 400;
     throw error;
   }

    const validation = validateOperatingHours(req.body);

    if (!validation.isValid) {
      const error = new Error("Invalid operating hours data");
      error.statusCode = 400;
      error.errors = validation.errors;
      throw error;
    }

    const { dayOfWeek, openingTime, closingTime } = req.body;

    const operatingHours = await saveOperatingHours({
      ownerId: req.user.userId,
      venueId,
      dayOfWeek: Number(dayOfWeek),
      openingTime,
      closingTime
    });

    res.status(200).json({
      success: true,
      message: "Operating hours saved successfully",
      data: operatingHours
    });

  } catch (error) {
    next(error);
  }
};


// Retrieve all operating hours for a Venue.
const getOperatingHoursController = async (req, res, next) => {
  try {
    const { venueId } = req.params;

    const venueValidation = validateVenueId(venueId);

    if (!validateVenueId(venueId)) {
  const error = new Error("Invalid Venue ID");
  error.statusCode = 400;
  throw error;
}

    const operatingHours = await getOperatingHours({
      ownerId: req.user.userId,
      venueId
    });

    res.status(200).json({
      success: true,
      message: "Operating hours retrieved successfully",
      count: operatingHours.length,
      data: operatingHours
    });

  } catch (error) {
    next(error);
  }
};


// Retrieve operating hours for one specific day.
const getOperatingHoursByDayController = async (req, res, next) => {
  try {
    const { venueId, dayOfWeek } = req.params;

    const venueValidation = validateVenueId(venueId);

    if (!validateVenueId(venueId)) {
  const error = new Error("Invalid Venue ID");
  error.statusCode = 400;
  throw error;
}

    if (!validateDayOfWeek(dayOfWeek)) {
      const error = new Error(
        "Day of week must be an integer between 1 and 7"
      );
      error.statusCode = 400;
      throw error;
    }

    const operatingHours = await getOperatingHoursByDay({
      ownerId: req.user.userId,
      venueId,
      dayOfWeek: Number(dayOfWeek)
    });

    res.status(200).json({
      success: true,
      message: "Operating hours retrieved successfully",
      data: operatingHours
    });

  } catch (error) {
    next(error);
  }
};


// Delete operating hours for one specific day.
const deleteOperatingHoursController = async (req, res, next) => {
  try {
    const { venueId, dayOfWeek } = req.params;

    const venueValidation = validateVenueId(venueId);

    if (!validateVenueId(venueId)) {
  const error = new Error("Invalid Venue ID");
  error.statusCode = 400;
  throw error;
}

    if (!validateDayOfWeek(dayOfWeek)) {
      const error = new Error(
        "Day of week must be an integer between 1 and 7"
      );
      error.statusCode = 400;
      throw error;
    }

    const operatingHours = await deleteOperatingHours({
      ownerId: req.user.userId,
      venueId,
      dayOfWeek: Number(dayOfWeek)
    });

    res.status(200).json({
      success: true,
      message: "Operating hours deleted successfully",
      data: operatingHours
    });

  } catch (error) {
    next(error);
  }
};


export {
  saveOperatingHoursController,
  getOperatingHoursController,
  getOperatingHoursByDayController,
  deleteOperatingHoursController
};