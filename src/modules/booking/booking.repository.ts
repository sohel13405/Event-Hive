import pool from "../../config/db";
import { CreateBookingData } from "./booking.types";

export const createBooking = async (
  bookingData: CreateBookingData,
  attendeeId: number,
) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Find and lock the event
    const eventResult = await client.query(
      `SELECT *
       FROM events
       WHERE id = $1
       FOR UPDATE`,
      [bookingData.event_id],
    );

    const event = eventResult.rows[0];

    if (!event) {
      throw new Error("EVENT_NOT_FOUND");
    }

    if (event.organizer_id === attendeeId) {
      throw new Error("OWN_EVENT");
    }

    if (new Date(event.date) <= new Date()) {
      throw new Error("EVENT_EXPIRED");
    }

    if (event.available_seats < bookingData.tickets_booked) {
      throw new Error("INSUFFICIENT_SEATS");
    }

    const totalPrice = Number(event.price) * bookingData.tickets_booked;

    // Decrease available seats
    await client.query(
      `UPDATE events
       SET available_seats = available_seats - $1
       WHERE id = $2`,
      [bookingData.tickets_booked, bookingData.event_id],
    );

    // Create booking
    const bookingResult = await client.query(
      `INSERT INTO bookings (
        event_id,
        attendee_id,
        tickets_booked,
        total_price
      )
      VALUES ($1, $2, $3, $4)
      RETURNING *`,
      [
        bookingData.event_id,
        attendeeId,
        bookingData.tickets_booked,
        totalPrice,
      ],
    );

    await client.query("COMMIT");

    return bookingResult.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const getMyBookings = async (userId: number) => {
  const result = await pool.query(
    `SELECT
      bookings.*,
      json_build_object(
        'id', events.id,
        'title', events.title,
        'date', events.date,
        'location', events.location
      ) AS event
    FROM bookings
    JOIN events
      ON bookings.event_id = events.id
    WHERE bookings.attendee_id = $1
    ORDER BY bookings.created_at DESC`,
    [userId],
  );

  return result.rows;
};

export const cancelBooking = async (bookingId: number, userId: number) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const bookingResult = await client.query(
      `SELECT *
       FROM bookings
       WHERE id = $1
       FOR UPDATE`,
      [bookingId],
    );

    const booking = bookingResult.rows[0];

    if (!booking) {
      throw new Error("BOOKING_NOT_FOUND");
    }

    if (booking.attendee_id !== userId) {
      throw new Error("FORBIDDEN");
    }

    if (booking.status === "cancelled") {
      throw new Error("ALREADY_CANCELLED");
    }

    const eventResult = await client.query(
      `SELECT *
   FROM events
   WHERE id = $1
   FOR UPDATE`,
      [booking.event_id],
    );

    const event = eventResult.rows[0];

    if (!event) {
      throw new Error("EVENT_NOT_FOUND");
    }

    if (new Date(event.date) <= new Date()) {
      throw new Error("EVENT_EXPIRED");
    }

    const updatedBookingResult = await client.query(
  `UPDATE bookings
   SET status = 'cancelled'
   WHERE id = $1
   RETURNING *`,
  [bookingId]
);

await client.query(
  `UPDATE events
   SET available_seats = available_seats + $1
   WHERE id = $2`,
  [booking.tickets_booked, booking.event_id]
);

await client.query("COMMIT");

return updatedBookingResult.rows[0];

    // More logic will be added in the next steps.
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};
