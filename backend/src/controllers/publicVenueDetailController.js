
import { getPublicVenueDetails } from "../services/publicVenueDetailService.js";

const getPublicVenueDetailsController = async (req, res, next) => {
  try {
    const { venueId } = req.params;

    // Validate the Venue ID.
    if (!/^[1-9]\d*$/.test(venueId)) {
      return res.status(400).json({
        success: false,
        message: "Venue ID must be a positive integer",
      });
    }

    const venue = await getPublicVenueDetails(venueId);

    return res.status(200).json({
      success: true,
      message: "Venue details retrieved successfully",
      data: venue,
    });
  } catch (error) {
    next(error);
  }
};

export { getPublicVenueDetailsController };
