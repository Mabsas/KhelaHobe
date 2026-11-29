
import {
  getOwnerBookings,
  verifyBookingPayment,
  rejectBookingPayment
} from "../services/ownerBookingService.js";

import {
  validateBookingId
} from "../validators/bookingValidator.js";

// Get bookings belonging to the authenticated Owner.
const getOwnerBookingsController = async (req, res, next) => {
  try {
    const bookings = await getOwnerBookings({
      ownerId: req.user.userId
    });

    return res.status(200).json({
      success: true,
      message: "Bookings retrieved successfully",
      data: bookings
    });
  } catch (error) {
    next(error);
  }
};


// Verify a customer's advance payment.
const verifyBookingPaymentController = async (req, res, next) => {
  try {
    const validation = validateBookingId(req.params.bookingId);

    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.errors
      });
    }

    const booking = await verifyBookingPayment({
      ownerId: req.user.userId,
      bookingId: Number(req.params.bookingId)
    });

    return res.status(200).json({
      success: true,
      message: "Booking payment verified successfully",
      data: booking
    });
  } catch (error) {
    next(error);
  }
};


// Reject a customer's advance payment.
const rejectBookingPaymentController = async (req, res, next) => {
  try {
    const validation = validateBookingId(req.params.bookingId);

    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.errors
      });
    }

    const booking = await rejectBookingPayment({
      ownerId: req.user.userId,
      bookingId: Number(req.params.bookingId)
    });

    return res.status(200).json({
      success: true,
      message: "Booking payment rejected successfully",
      data: booking
    });
  } catch (error) {
    next(error);
  }
};


export {
  getOwnerBookingsController,
  verifyBookingPaymentController,
  rejectBookingPaymentController
};
