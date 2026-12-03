import { NextFunction, Request, Response } from "express";
import { cancelBookingService, createBookingService, getMyBookingsService } from "./booking.service";
import { createBookingValidationSchema } from "./booking.validation";

export const createBookingController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const validatedData = createBookingValidationSchema.parse(
      req.body
    );

    const attendeeId = req.user!.id;

    const booking = await createBookingService(
      validatedData,
      attendeeId
    );

    res.status(201).json({
      success: true,
      message: "Booking created successfully",
      data: booking,
    });
  } catch (error) {
    next(error);
  }
};


export const getMyBookingsController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.user!.id;

    const bookings = await getMyBookingsService(userId);

    res.status(200).json({
      success: true,
      message: "Bookings retrieved successfully",
      data: bookings,
    });
  } catch (error) {
    next(error);
  }
};


export const cancelBookingController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const bookingId = Number(req.params.id);
    const userId = req.user!.id;

    const booking = await cancelBookingService(
      bookingId,
      userId
    );

    res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
      data: booking,
    });
  } catch (error) {
    next(error);
  }
};