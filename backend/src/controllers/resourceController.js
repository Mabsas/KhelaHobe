
import {
  validateCreateResource,
  validateVenueId,
  validateUpdateResource,
  validateResourceStatus
} from "../validators/resourceValidator.js";

import {
  createResource,
  getResourcesByVenue,
  getResourceById,
  updateResource,
  updateResourceStatus,
  deleteResource
} from "../services/resourceService.js";


const createResourceController = async (req, res, next) => {
  try {
    const { venueId } = req.params;

    // 1. Validate Venue ID from the URL.
    if (!validateVenueId(venueId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Venue ID"
      });
    }

    // 2. Validate the request body.
    const validation = validateCreateResource(req.body);

    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.errors
      });
    }

    // 3. Create the Resource.
    const resource = await createResource({
      ownerId: req.user.userId,
      venueId,
      ...req.body
    });

    // 4. Send the response.
    return res.status(201).json({
      success: true,
      message: "Resource created successfully",
      data: resource
    });

  } catch (error) {
    // Handle duplicate Resource names.
    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "A Resource with this name already exists in this Venue"
      });
    }

    next(error);
  }
};


const getResourcesByVenueController = async (req, res, next) => {
  try {
    const { venueId } = req.params;

    // 1. Validate Venue ID.
    if (!validateVenueId(venueId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Venue ID"
      });
    }

    // 2. Retrieve Resources.
    const resources = await getResourcesByVenue({
      ownerId: req.user.userId,
      venueId
    });

    // 3. Send response.
    return res.status(200).json({
      success: true,
      message: "Resources retrieved successfully",
      count: resources.length,
      data: resources
    });

  } catch (error) {
    next(error);
  }
};


const getResourceByIdController = async (req, res, next) => {
  try {
    const { venueId, resourceId } = req.params;

    // 1. Validate Venue ID.
    if (!validateVenueId(venueId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Venue ID"
      });
    }

    // 2. Validate Resource ID.
    if (!validateVenueId(resourceId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Resource ID"
      });
    }

    // 3. Retrieve the Resource.
    const resource = await getResourceById({
      ownerId: req.user.userId,
      venueId,
      resourceId
    });

    // 4. Send response.
    return res.status(200).json({
      success: true,
      message: "Resource retrieved successfully",
      data: resource
    });

  } catch (error) {
    next(error);
  }
};


const updateResourceController = async (req, res, next) => {
  try {
    const { venueId, resourceId } = req.params;

    // 1. Validate Venue ID.
    if (!validateVenueId(venueId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Venue ID"
      });
    }

    // 2. Validate Resource ID.
    if (!validateVenueId(resourceId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Resource ID"
      });
    }

    // 3. Validate update fields.
    const validation = validateUpdateResource(req.body);

    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.errors
      });
    }

    // 4. Update the Resource.
    const resource = await updateResource({
      ownerId: req.user.userId,
      venueId,
      resourceId,
      updates: req.body
    });

    // 5. Send response.
    return res.status(200).json({
      success: true,
      message: "Resource updated successfully",
      data: resource
    });

  } catch (error) {
    // Handle duplicate Resource names.
    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "A Resource with this name already exists in this Venue"
      });
    }

    next(error);
  }
};


const updateResourceStatusController = async (req, res, next) => {
  try {
    const { venueId, resourceId } = req.params;

    // 1. Validate Venue ID.
    if (!validateVenueId(venueId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Venue ID"
      });
    }

    // 2. Validate Resource ID.
    if (!validateVenueId(resourceId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Resource ID"
      });
    }

    // 3. Validate the requested status.
    const validation = validateResourceStatus(req.body);

    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.errors
      });
    }

    // 4. Update Resource status.
    const resource = await updateResourceStatus({
      ownerId: req.user.userId,
      venueId,
      resourceId,
      status: req.body.status
    });

    // 5. Send response.
    return res.status(200).json({
      success: true,
      message: "Resource status updated successfully",
      data: resource
    });

  } catch (error) {
    next(error);
  }
};


const deleteResourceController = async (req, res, next) => {
  try {
    const { venueId, resourceId } = req.params;

    // 1. Validate Venue ID.
    if (!validateVenueId(venueId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Venue ID"
      });
    }

    // 2. Validate Resource ID.
    if (!validateVenueId(resourceId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Resource ID"
      });
    }

    // 3. Delete the Resource.
    const resource = await deleteResource({
      ownerId: req.user.userId,
      venueId,
      resourceId
    });

    // 4. Send response.
    return res.status(200).json({
      success: true,
      message: "Resource deleted successfully",
      data: resource
    });

  } catch (error) {
    next(error);
  }
};


export {
  createResourceController,
  getResourcesByVenueController,
  getResourceByIdController,
  updateResourceController,
  updateResourceStatusController,
  deleteResourceController
};
