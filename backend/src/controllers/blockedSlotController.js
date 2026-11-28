
import {
    validateBlockedSlotId,
    validateBlockedSlotInput
} from "../validators/blockedSlotValidator.js";

import { validateVenueId } from "../validators/resourceValidator.js";

import {
    createBlockedSlot,
    getBlockedSlots,
    getBlockedSlotById,
    deleteBlockedSlot
} from "../services/blockedSlotService.js";


// 1. Create a blocked period.
const createBlockedSlotController = async (req, res, next) => {
    try {
        const { venueId } = req.params;
        const { resourceId, startTime, endTime, reason } = req.body;

        // Validate Venue ID.
        if (!validateVenueId(venueId)) {
            const error = new Error("Invalid Venue ID");
            error.statusCode = 400;
            throw error;
        }

        // Validate request body.
        const validation = validateBlockedSlotInput(req.body);

        if (!validation.isValid) {
            const error = new Error("Invalid blocked slot data");
            error.statusCode = 400;
            error.errors = validation.errors;
            throw error;
        }

        const blockedSlot = await createBlockedSlot({
            ownerId: req.user.userId,
            venueId,
            resourceId,
            startTime,
            endTime,
            reason
        });

        return res.status(201).json({
            success: true,
            message: "Blocked slot created successfully",
            data: blockedSlot
        });

    } catch (error) {
        next(error);
    }
};


// 2. Retrieve all blocked periods for a Venue.
const getBlockedSlotsController = async (req, res, next) => {
    try {
        const { venueId } = req.params;

        if (!validateVenueId(venueId)) {
            const error = new Error("Invalid Venue ID");
            error.statusCode = 400;
            throw error;
        }

        const blockedSlots = await getBlockedSlots({
            ownerId: req.user.userId,
            venueId
        });

        return res.status(200).json({
            success: true,
            message: "Blocked slots retrieved successfully",
            count: blockedSlots.length,
            data: blockedSlots
        });

    } catch (error) {
        next(error);
    }
};


// 3. Retrieve one blocked period by ID.
const getBlockedSlotByIdController = async (req, res, next) => {
    try {
        const { venueId, blockedSlotId } = req.params;

        if (!validateVenueId(venueId)) {
            const error = new Error("Invalid Venue ID");
            error.statusCode = 400;
            throw error;
        }

        if (!validateBlockedSlotId(blockedSlotId)) {
            const error = new Error("Invalid Blocked Slot ID");
            error.statusCode = 400;
            throw error;
        }

        const blockedSlot = await getBlockedSlotById({
            ownerId: req.user.userId,
            venueId,
            blockedSlotId
        });

        return res.status(200).json({
            success: true,
            message: "Blocked slot retrieved successfully",
            data: blockedSlot
        });

    } catch (error) {
        next(error);
    }
};


// 4. Delete a blocked period.
const deleteBlockedSlotController = async (req, res, next) => {
    try {
        const { venueId, blockedSlotId } = req.params;

        if (!validateVenueId(venueId)) {
            const error = new Error("Invalid Venue ID");
            error.statusCode = 400;
            throw error;
        }

        if (!validateBlockedSlotId(blockedSlotId)) {
            const error = new Error("Invalid Blocked Slot ID");
            error.statusCode = 400;
            throw error;
        }

        const deletedSlot = await deleteBlockedSlot({
            ownerId: req.user.userId,
            venueId,
            blockedSlotId
        });

        return res.status(200).json({
            success: true,
            message: "Blocked slot deleted successfully",
            data: deletedSlot
        });

    } catch (error) {
        next(error);
    }
};


export {
    createBlockedSlotController,
    getBlockedSlotsController,
    getBlockedSlotByIdController,
    deleteBlockedSlotController
};
