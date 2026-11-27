import express from "express";

import authenticateUser from "../middleware/authMiddleware.js";

import {
  getResourceGamesController,
  assignGamesToResourceController,
  removeGameFromResourceController
} from "../controllers/resourceGameController.js";


const router = express.Router();

// Only authenticated Owners can manage Resource-Game assignments.
const ownerOnly = (req, res, next) => {
  if (req.user.role !== "OWNER") {
    return res.status(403).json({
      success: false,
      message: "Access denied. Owner access required."
    });
  }

  next();
};

// Get all Games assigned to a Resource.
router.get(
  "/venues/:venueId/resources/:resourceId/games",
  authenticateUser,
  ownerOnly,
  getResourceGamesController
);

// Assign multiple Games to a Resource.
router.post(
  "/venues/:venueId/resources/:resourceId/games",
  authenticateUser,
  ownerOnly,
  assignGamesToResourceController
);

// Remove one Game from a Resource.
router.delete(
  "/venues/:venueId/resources/:resourceId/games/:gameId",
  authenticateUser,
  ownerOnly,
  removeGameFromResourceController
);

export default router;