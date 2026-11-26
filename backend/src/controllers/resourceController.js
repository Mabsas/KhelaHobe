
import {
  validateCreateResource,
  validateVenueId
} from "../validators/resourceValidator.js";

import {
  createResource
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


export {
  createResourceController
};
