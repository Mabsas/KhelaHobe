
import express from "express";

import authenticateUser from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";
import venueImageUpload from "../middleware/venueImageUpload.js";

import {
    uploadVenueImageController,
    getVenueImageController,
    deleteVenueImageController,
} from "../controllers/venueImageController.js";

const router = express.Router();

// All routes require an authenticated OWNER.
router.use(authenticateUser);
router.use(authorizeRoles("OWNER"));

// Upload or replace the Venue image.
router.post(
    "/venues/:venueId/image",
    venueImageUpload,
    uploadVenueImageController
);

// Retrieve the Venue image.
router.get(
    "/venues/:venueId/image",
    getVenueImageController
);

// Delete the Venue image.
router.delete(
    "/venues/:venueId/image",
    deleteVenueImageController
);

export default router;
