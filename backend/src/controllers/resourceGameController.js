import {
  validateVenueId
} from "../validators/resourceValidator.js";

import {
  validateResourceId,
  validateGameId,
  validateAssignGames
} from "../validators/resourceGameValidator.js";

import {
  getResourceGames,
  assignGamesToResource,
  removeGameFromResource
} from "../services/resourceGameService.js";


const getResourceGamesController = async (req, res, next) => {
  try {
    const { venueId, resourceId } = req.params;

    // 1. Validate the Venue ID.
    if (!validateVenueId(venueId)) {
      const error = new Error("Invalid Venue ID");
      error.statusCode = 400;
      throw error;
    }

    // 2. Validate the Resource ID.
    if (!validateResourceId(resourceId)) {
      const error = new Error("Invalid Resource ID");
      error.statusCode = 400;
      throw error;
    }

    // 3. Retrieve assigned Games.
    const games = await getResourceGames({
      ownerId: req.user.userId,
      venueId,
      resourceId
    });

    // 4. Send the response.
    return res.status(200).json({
      success: true,
      count: games.length,
      data: games
    });

  } catch (error) {
    next(error);
  }
};

const assignGamesToResourceController = async (req, res, next) => {
  try {
    const { venueId, resourceId } = req.params;

    // 1. Validate the Venue ID.
    if (!validateVenueId(venueId)) {
      const error = new Error("Invalid Venue ID");
      error.statusCode = 400;
      throw error;
    }

    // 2. Validate the Resource ID.
    if (!validateResourceId(resourceId)) {
      const error = new Error("Invalid Resource ID");
      error.statusCode = 400;
      throw error;
    }

    // 3. Validate the request body.
    const validation = validateAssignGames(req.body);

    if (!validation.isValid) {
      const error = new Error("Validation failed");
      error.statusCode = 400;
      error.errors = validation.errors;
      throw error;
    }

    // 4. Assign Games to the Resource.
    const assignedGames = await assignGamesToResource({
      ownerId: req.user.userId,
      venueId,
      resourceId,
      gameIds: req.body.gameIds
    });

    // 5. Send the response.
    return res.status(200).json({
      success: true,
      message: "Game assignments processed successfully",
      count: assignedGames.length,
      data: assignedGames
    });

  } catch (error) {
    next(error);
  }
};


const removeGameFromResourceController = async (req, res, next) => {
  try {
    const { venueId, resourceId, gameId } = req.params;

    // 1. Validate the Venue ID.
    if (!validateVenueId(venueId)) {
      const error = new Error("Invalid Venue ID");
      error.statusCode = 400;
      throw error;
    }

    // 2. Validate the Resource ID.
    if (!validateResourceId(resourceId)) {
      const error = new Error("Invalid Resource ID");
      error.statusCode = 400;
      throw error;
    }

    // 3. Validate the Game ID.
    if (!validateGameId(gameId)) {
      const error = new Error("Invalid Game ID");
      error.statusCode = 400;
      throw error;
    }

    // 4. Remove the Game assignment.
    const removedAssignment = await removeGameFromResource({
      ownerId: req.user.userId,
      venueId,
      resourceId,
      gameId
    });

    // 5. Send the response.
    return res.status(200).json({
      success: true,
      message: "Game removed from Resource successfully",
      data: removedAssignment
    });

  } catch (error) {
    next(error);
  }
};

export {
  getResourceGamesController,
  assignGamesToResourceController,
  removeGameFromResourceController
};