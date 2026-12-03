import AppError from "../../utils/AppError";
import { cancelBooking, createBooking, getMyBookings } from "./booking.repository";
import { CreateBookingData } from "./booking.types";

export const createBookingService = async (
  bookingData: CreateBookingData,
  attendeeId: number
) => {
  try {
    const booking = await createBooking(
      bookingData,
      attendeeId
    );

    return booking;
  } catch (error) {
    if (error instanceof Error) {
      switch (error.message) {
        case "EVENT_NOT_FOUND":
          throw new AppError(404, "Event not found");

        case "OWN_EVENT":
          throw new AppError(
            403,
            "You cannot book your own event"
          );

        case "EVENT_EXPIRED":
          throw new AppError(
            400,
            "Cannot book an event that has already passed"
          );

        case "INSUFFICIENT_SEATS":
          throw new AppError(
            400,
            "Not enough available seats"
          );
      }
    }

    throw error;
  }
};

export const getMyBookingsService = async (userId: number) => {
  const bookings = await getMyBookings(userId);

  return bookings;
};


export const cancelBookingService = async (
  bookingId: number,
  userId: number
) => {
  try {
    const booking = await cancelBooking(bookingId, userId);

    return booking;
  } catch (error) {
    if (error instanceof Error) {
      switch (error.message) {
        case "BOOKING_NOT_FOUND":
          throw new AppError(404, "Booking not found");

        case "FORBIDDEN":
          throw new AppError(403, "You are not allowed to cancel this booking");

        case "ALREADY_CANCELLED":
          throw new AppError(409, "Booking is already cancelled");

        case "EVENT_NOT_FOUND":
          throw new AppError(404, "Event not found");

        case "EVENT_EXPIRED":
          throw new AppError(400, "Cannot cancel booking after event has passed");
      }
    }

    throw error;
  }
};