
import express from "express";

import authenticateUser from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

import {
  createBookingController
} from "../controllers/bookingController.js";

const router = express.Router();

// Customer creates a booking.
router.post(
  "/",
  authenticateUser,
  authorizeRoles("CUSTOMER"),
  createBookingController
);

export default router;
