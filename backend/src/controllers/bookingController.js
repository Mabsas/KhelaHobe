
import {
  validateCreateBooking
} from "../validators/bookingValidator.js";

import {
  createBooking
} from "../services/bookingService.js";

const createBookingController = async (req, res, next) => {
  try {
    // 1. Validate the request body.
    const validation = validateCreateBooking(req.body);

    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.errors
      });
    }

    // 2. Get the authenticated customer's ID.
    const userId = req.user.userId;

    // 3. Create the booking through the service.
    const booking = await createBooking({
      userId,
      resourceId: req.body.resourceId,
      startTime: req.body.startTime,
      durationMinutes: req.body.durationMinutes
    });

    // 4. Return the created booking.
    return res.status(201).json({
      success: true,
      message: "Booking created successfully",
      data: booking
    });
  } catch (error) {
    next(error);
  }
};

export {
  createBookingController
};
