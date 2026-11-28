
import { validateAvailabilityInput } from "../validators/availabilityValidator.js";
import { getResourceAvailability } from "../services/availabilityService.js";

const getResourceAvailabilityController = async (req, res, next) => {
  try {
    const { venueId, resourceId } = req.params;
    const { date } = req.query;

    const validation = validateAvailabilityInput({
      venueId,
      resourceId,
      date
    });

    if (!validation.isValid) {
      const error = new Error("Invalid availability request");
      error.statusCode = 400;
      error.errors = validation.errors;
      throw error;
    }

    const availability = await getResourceAvailability({
      venueId,
      resourceId,
      date
    });

    return res.status(200).json({
      success: true,
      message: "Resource availability retrieved successfully",
      data: availability
    });
  } catch (error) {
    next(error);
  }
};

export {
  getResourceAvailabilityController
};
