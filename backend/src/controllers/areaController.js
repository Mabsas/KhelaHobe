import {
  validateCreateArea,
  validateUpdateArea,
  validateGetSuperAdminAreasQuery
} from "../validators/areaValidator.js";

import {
  createArea,
  getSuperAdminAreas,
  updateArea
} from "../services/areaService.js";

// POST /api/v1/super-admin/areas
const createAreaController = async (req, res, next) => {
  try {
    const { districtId, name } = req.body;

    const validation = validateCreateArea({
      districtId,
      name
    });

    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.errors
      });
    }

    const area = await createArea({
      districtId: Number(districtId),
      name
    });

    return res.status(201).json({
      success: true,
      message: "Area created successfully",
      area
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/v1/super-admin/areas
const getAllAreasController = async (req, res, next) => {
  try {
    const validation = validateGetSuperAdminAreasQuery(req.query);

    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.errors
      });
    }

    const data = await getSuperAdminAreas(validation.value);

    return res.status(200).json({
      success: true,
      message: "Areas retrieved successfully",
      data
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/v1/super-admin/areas/:areaId
const updateAreaController = async (req, res, next) => {
  try {
    const areaId = Number(req.params.areaId);
    const { name } = req.body;

    if (
      !Number.isInteger(areaId) ||
      areaId <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Area ID must be a positive integer"
      });
    }

    const validation = validateUpdateArea({ name });

    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.errors
      });
    }

    const area = await updateArea({
      areaId,
      name
    });

    return res.status(200).json({
      success: true,
      message: "Area updated successfully",
      area
    });
  } catch (error) {
    next(error);
  }
};

export {
  createAreaController,
  getAllAreasController,
  updateAreaController
};
