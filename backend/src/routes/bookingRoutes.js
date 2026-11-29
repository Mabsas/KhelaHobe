
import express from "express";

import authenticateUser from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

import {
  createBookingController,
  getCustomerBookingsController,
  getCustomerBookingByIdController
} from "../controllers/bookingController.js";

const router = express.Router();

// All booking routes require an authenticated CUSTOMER.
router.use(authenticateUser);
router.use(authorizeRoles("CUSTOMER"));

// Create a booking.
router.post("/", createBookingController);

// Retrieve all bookings belonging to the customer.
router.get("/", getCustomerBookingsController);

// Retrieve one specific booking.
router.get("/:bookingId", getCustomerBookingByIdController);

export default router;
