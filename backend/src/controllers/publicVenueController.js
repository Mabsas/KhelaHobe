
import { getPublicVenues } from "../services/publicVenueService.js";

const getPublicVenuesController = async (req, res, next) => {
  try {
    const {
      activityId,
      divisionId,
      districtId,
      areaId,
      search,
    } = req.query;

    const filters = {
      activityId,
      divisionId,
      districtId,
      areaId,
      search: search?.trim() || "",
    };

    const numericFilters = [
      ["activityId", activityId],
      ["divisionId", divisionId],
      ["districtId", districtId],
      ["areaId", areaId],
    ];

    for (const [field, value] of numericFilters) {
      if (
        value !== undefined &&
        !/^[1-9]\d*$/.test(value)
      ) {
        return res.status(400).json({
          success: false,
          message: `${field} must be a positive integer`,
        });
      }
    }

    const venues = await getPublicVenues(filters);

    return res.status(200).json({
      success: true,
      count: venues.length,
      data: venues,
    });
  } catch (error) {
    next(error);
  }
};

export { getPublicVenuesController };
