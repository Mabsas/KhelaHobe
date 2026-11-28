import express from "express";

import authenticateUser from "../middleware/authMiddleware.js";

import {
  saveOperatingHoursController,
  getOperatingHoursController,
  getOperatingHoursByDayController,
  deleteOperatingHoursController
} from "../controllers/operatingHoursController.js";


const router = express.Router();


// Only authenticated Owners can manage operating hours.
const ownerOnly = (req, res, next) => {
  if (req.user.role !== "OWNER") {
    return res.status(403).json({
      success: false,
      message: "Access denied. Only Owners can manage operating hours."
    });
  }

  next();
};


// Get all operating hours for a Venue.
router.get(
  "/venues/:venueId/operating-hours",
  authenticateUser,
  ownerOnly,
  getOperatingHoursController
);


// Get operating hours for a specific day.
router.get(
  "/venues/:venueId/operating-hours/:dayOfWeek",
  authenticateUser,
  ownerOnly,
  getOperatingHoursByDayController
);


// Add or update operating hours for a day.
router.put(
  "/venues/:venueId/operating-hours",
  authenticateUser,
  ownerOnly,
  saveOperatingHoursController
);


// Delete operating hours for a specific day.
router.delete(
  "/venues/:venueId/operating-hours/:dayOfWeek",
  authenticateUser,
  ownerOnly,
  deleteOperatingHoursController
);


export default router;