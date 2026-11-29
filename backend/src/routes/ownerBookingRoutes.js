
import express from "express";

import authenticateUser from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

import {
  getOwnerBookingsController,
  verifyBookingPaymentController,
  rejectBookingPaymentController
} from "../controllers/ownerBookingController.js";

const router = express.Router();

// All Owner booking routes require an authenticated OWNER.
router.use(authenticateUser);
router.use(authorizeRoles("OWNER"));

// Retrieve bookings belonging to the Owner's Venues.
router.get("/bookings", getOwnerBookingsController);

// Verify a customer's advance payment.
router.patch(
  "/bookings/:bookingId/verify-payment",
  verifyBookingPaymentController
);

// Reject a customer's advance payment.
router.patch(
  "/bookings/:bookingId/reject-payment",
  rejectBookingPaymentController
);

export default router;
