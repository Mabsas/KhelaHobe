
import express from "express";

import authenticateUser from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

import {
  createBookingController,
  getCustomerBookingsController,
  getCustomerBookingByIdController,
  cancelCustomerBookingController
} from "../controllers/bookingController.js";

const router = express.Router();

router.use(authenticateUser);
router.use(authorizeRoles("CUSTOMER"));

router.post("/", createBookingController);
router.get("/", getCustomerBookingsController);
router.get("/:bookingId", getCustomerBookingByIdController);

// Cancel a pending customer booking.
router.patch("/:bookingId/cancel", cancelCustomerBookingController);

export default router;
