
import express from "express";

import authenticate from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";
import resourceImageUpload from "../middleware/resourceImageUpload.js";

import {
  uploadResourceImageController,
  getResourceImagesController,
  setPrimaryResourceImageController,
  deleteResourceImageController,
} from "../controllers/resourceImageController.js";

const router = express.Router();

router.use(authenticate);
router.use(authorizeRoles("OWNER"));

// Upload an image.
router.post(
  "/venues/:venueId/resources/:resourceId/images",
  resourceImageUpload,
  uploadResourceImageController
);

// Get all images.
router.get(
  "/venues/:venueId/resources/:resourceId/images",
  getResourceImagesController
);

// Change primary image.
router.patch(
  "/venues/:venueId/resources/:resourceId/images/:imageId/primary",
  setPrimaryResourceImageController
);

// Delete an image.
router.delete(
  "/venues/:venueId/resources/:resourceId/images/:imageId",
  deleteResourceImageController
);

export default router;
