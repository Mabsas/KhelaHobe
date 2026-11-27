
import {
  validateCreateGame,
  validateUpdateGame,
  validateGameId
} from "../validators/gameValidator.js";

import {
  createGame,
  getGames,
  getGameById,
  updateGame,
  deleteGame
} from "../services/gameService.js";


const createGameController = async (req, res, next) => {
  try {
    // 1. Validate request body.
    const validation = validateCreateGame(req.body);

    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.errors
      });
    }

    // 2. Create Game for the logged-in Owner.
    const game = await createGame(req.user.userId, req.body);

    // 3. Send response.
    return res.status(201).json({
      success: true,
      message: "Game created successfully",
      data: game
    });

  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "A Game with this name already exists in your catalogue"
      });
    }

    next(error);
  }
};


const getGamesController = async (req, res, next) => {
  try {
    const games = await getGames(req.user.userId);

    return res.status(200).json({
      success: true,
      message: "Games retrieved successfully",
      count: games.length,
      data: games
    });

  } catch (error) {
    next(error);
  }
};


const getGameByIdController = async (req, res, next) => {
  try {
    const { gameId } = req.params;

    if (!validateGameId(gameId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Game ID"
      });
    }

    const game = await getGameById(req.user.userId, gameId);

    return res.status(200).json({
      success: true,
      message: "Game retrieved successfully",
      data: game
    });

  } catch (error) {
    next(error);
  }
};


const updateGameController = async (req, res, next) => {
  try {
    const { gameId } = req.params;

    if (!validateGameId(gameId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Game ID"
      });
    }

    const validation = validateUpdateGame(req.body);

    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.errors
      });
    }

    const game = await updateGame(
      req.user.userId,
      gameId,
      req.body
    );

    return res.status(200).json({
      success: true,
      message: "Game updated successfully",
      data: game
    });

  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "A Game with this name already exists in your catalogue"
      });
    }

    next(error);
  }
};


const deleteGameController = async (req, res, next) => {
  try {
    const { gameId } = req.params;

    if (!validateGameId(gameId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Game ID"
      });
    }

    const game = await deleteGame(req.user.userId, gameId);

    return res.status(200).json({
      success: true,
      message: "Game deleted successfully",
      data: game
    });

  } catch (error) {
    next(error);
  }
};


export {
  createGameController,
  getGamesController,
  getGameByIdController,
  updateGameController,
  deleteGameController
};
