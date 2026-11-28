
import express from "express";

import authenticateUser from "../middleware/authMiddleware.js";

import {
    createBlockedSlotController,
    getBlockedSlotsController,
    getBlockedSlotByIdController,
    deleteBlockedSlotController
} from "../controllers/blockedSlotController.js";

const router = express.Router();


// Allow only authenticated Owners.
const ownerOnly = (req, res, next) => {
    if (req.user.role !== "OWNER") {
        return res.status(403).json({
            success: false,
            message: "Access denied. Only Owners can manage blocked slots."
        });
    }

    next();
};


// Apply authentication and Owner authorization to all routes.
router.use(authenticateUser);
router.use(ownerOnly);


// Create a blocked period.
router.post(
    "/venues/:venueId/blocked-slots",
    createBlockedSlotController
);


// Retrieve all blocked periods for a Venue.
router.get(
    "/venues/:venueId/blocked-slots",
    getBlockedSlotsController
);


// Retrieve one blocked period.
router.get(
    "/venues/:venueId/blocked-slots/:blockedSlotId",
    getBlockedSlotByIdController
);


// Delete a blocked period.
router.delete(
    "/venues/:venueId/blocked-slots/:blockedSlotId",
    deleteBlockedSlotController
);


export default router;
