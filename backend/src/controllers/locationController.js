
import {
  validateLocationId
} from "../validators/locationValidator.js";

import {
  getDivisions,
  getDistrictsByDivision,
  getAreasByDistrict
} from "../services/locationService.js";

// 1. Get all Divisions
const getDivisionsController = async (req, res, next) => {
  try {
    const divisions = await getDivisions();

    return res.status(200).json({
      success: true,
      count: divisions.length,
      divisions
    });
  } catch (error) {
    next(error);
  }
};

// 2. Get Districts by Division ID
const getDistrictsController = async (req, res, next) => {
  try {
    const validation = validateLocationId(
      req.query.divisionId,
      "divisionId"
    );

    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        errors: validation.errors
      });
    }

    const districts = await getDistrictsByDivision(
      Number(req.query.divisionId)
    );

    return res.status(200).json({
      success: true,
      count: districts.length,
      districts
    });
  } catch (error) {
    next(error);
  }
};

// 3. Get Areas by District ID
const getAreasController = async (req, res, next) => {
  try {
    const validation = validateLocationId(
      req.query.districtId,
      "districtId"
    );

    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        errors: validation.errors
      });
    }

    const areas = await getAreasByDistrict(
      Number(req.query.districtId)
    );

    return res.status(200).json({
      success: true,
      count: areas.length,
      areas
    });
  } catch (error) {
    next(error);
  }
};

export {
  getDivisionsController,
  getDistrictsController,
  getAreasController
};
