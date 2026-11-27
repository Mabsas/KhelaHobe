
import express from "express";

import authenticate from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

import {
  createGameController,
  getGamesController,
  getGameByIdController,
  updateGameController,
  deleteGameController
} from "../controllers/gameController.js";

const router = express.Router();

// All Game catalogue routes require an authenticated Owner.
router.use(authenticate);
router.use(authorizeRoles("OWNER"));

// Create a Game.
router.post("/games", createGameController);

// Get all Games owned by the logged-in Owner.
router.get("/games", getGamesController);

// Get one Game.
router.get("/games/:gameId", getGameByIdController);

// Update a Game.
router.patch("/games/:gameId", updateGameController);

// Delete a Game.
router.delete("/games/:gameId", deleteGameController);

export default router;
