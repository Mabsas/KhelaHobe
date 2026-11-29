
import {
  validateCreateBooking,
  validateGetBookings,
  validateBookingId
} from "../validators/bookingValidator.js";

import {
  createBooking
} from "../services/bookingService.js";

import {
  getCustomerBookings,
  getCustomerBookingById
} from "../services/bookingRetrievalService.js";

import {
  cancelCustomerBooking
} from "../services/bookingCancellationService.js";

// Create a new booking.
const createBookingController = async (req, res, next) => {
  try {
    const validation = validateCreateBooking(req.body);

    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.errors
      });
    }

    const userId = req.user.userId;

    const booking = await createBooking({
      userId,
      resourceId: req.body.resourceId,
      startTime: req.body.startTime,
      durationMinutes: req.body.durationMinutes,
      paymentMethod: req.body.paymentMethod,
      transactionId: req.body.transactionId
    });

    return res.status(201).json({
      success: true,
      message: "Booking created successfully",
      data: booking
    });
  } catch (error) {
    next(error);
  }
};

// Get all bookings belonging to the authenticated customer.
const getCustomerBookingsController = async (req, res, next) => {
  try {
    const validation = validateGetBookings(req.query);

    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.errors
      });
    }

    const bookings = await getCustomerBookings({
      userId: req.user.userId,
      status: req.query.status,
      period: req.query.period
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

// Get one specific booking belonging to the authenticated customer.
const getCustomerBookingByIdController = async (req, res, next) => {
  try {
    const validation = validateBookingId(req.params.bookingId);

    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.errors
      });
    }

    const booking = await getCustomerBookingById({
      userId: req.user.userId,
      bookingId: Number(req.params.bookingId)
    });

    return res.status(200).json({
      success: true,
      message: "Booking retrieved successfully",
      data: booking
    });
  } catch (error) {
    next(error);
  }
};

// Cancel a pending booking belonging to the authenticated customer.
const cancelCustomerBookingController = async (req, res, next) => {
  try {
    const validation = validateBookingId(req.params.bookingId);

    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.errors
      });
    }

    const booking = await cancelCustomerBooking({
      userId: req.user.userId,
      bookingId: Number(req.params.bookingId)
    });

    return res.status(200).json({
      success: true,
      message: "Booking cancelled successfully. The advance payment is non-refundable.",
      data: booking
    });
  } catch (error) {
    next(error);
  }
};

export {
  createBookingController,
  getCustomerBookingsController,
  getCustomerBookingByIdController,
  cancelCustomerBookingController
};
