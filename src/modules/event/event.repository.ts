import pool from "../../config/db";
import AppError from "../../utils/AppError";
import { createEventData, UpdateEventData } from "./event.types";


export const createEvent = async (
    eventData : createEventData,
    organizerId: number
)=> {
   const {
    title,
    description,
    category,
    date,
    location,
    total_seats,
    price,
   } = eventData;

   const result = await pool.query(
    `INSERT INTO events (
    title,
    description,
    category,
    date,
    location,
    total_seats,
    available_seats,
    price,
    organizer_id
    )
    VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
    RETURNING * `,
    [
        title,
        description,
        category,
        date,
        location,
        total_seats,
        price,
        organizerId,
    ]
   )

   return result.rows[0];
}


export const getAllEvents = async (search?: string) => {
  let query = `
    SELECT *
    FROM events
  `;

  const values: string[] = [];

  if (search) {
    query += `
      WHERE title ILIKE $1
      OR description ILIKE $1
    `;

    values.push(`%${search}%`);
  }

  query += ` ORDER BY created_at DESC`;

  const result = await pool.query(query, values);

  return result.rows;
};


export const getEventById = async (id: number) => {
  const result = await pool.query(
    `SELECT
      events.*,
      json_build_object(
        'id', users.id,
        'name', users.name,
        'email', users.email
      ) AS organizer
    FROM events
    JOIN users
      ON events.organizer_id = users.id
    WHERE events.id = $1`,
    [id]
  );

  return result.rows[0];
};


export const updateEvent = async (
  id: number,
  eventData: UpdateEventData,
  organizerId: number
) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const eventResult = await client.query(
      `SELECT *
       FROM events
       WHERE id = $1
       FOR UPDATE`,
      [id]
    );

    const existingEvent = eventResult.rows[0];

    if (!existingEvent) {
      await client.query("ROLLBACK");
      return null;
    }

    if (existingEvent.organizer_id !== organizerId) {
      await client.query("ROLLBACK");
      return null;
    }

    const fields = Object.keys(eventData) as (keyof UpdateEventData)[];

    const values = fields.map((field) => eventData[field]);

    const setClauses = fields.map(
      (field, index) => `${field} = $${index + 1}`
    );

    if (eventData.total_seats !== undefined) {
      const bookingResult = await client.query(
        `SELECT COALESCE(SUM(tickets_booked), 0) AS sold_seats
         FROM bookings
         WHERE event_id = $1
         AND status = 'confirmed'`,
        [id]
      );

      const soldSeats = Number(bookingResult.rows[0].sold_seats);

      const availableSeats = eventData.total_seats - soldSeats;

      if (availableSeats < 0) {
        throw new AppError(
          400,
          "Total seats cannot be less than confirmed bookings"
        );
      }

      values.push(availableSeats);

      setClauses.push(`available_seats = $${values.length}`);
    }

    const result = await client.query(
      `UPDATE events
       SET ${setClauses.join(", ")}
       WHERE id = $${values.length + 1}
       RETURNING *`,
      [...values, id]
    );

    await client.query("COMMIT");

    return result.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const deleteEvent = async (
  id: number,
  organizerId: number
) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Check whether the event exists and lock its row
    const eventResult = await client.query(
      `SELECT *
       FROM events
       WHERE id = $1
       FOR UPDATE`,
      [id]
    );

    const event = eventResult.rows[0];

    if (!event) {
      await client.query("ROLLBACK");
      return { status: "not_found" };
    }

    if (event.organizer_id !== organizerId) {
      await client.query("ROLLBACK");
      return { status: "forbidden" };
    }

    // Check confirmed bookings
    const bookingResult = await client.query(
      `SELECT id
       FROM bookings
       WHERE event_id = $1
       AND status = 'confirmed'
       LIMIT 1`,
      [id]
    );

    if (bookingResult.rows.length > 0) {
      await client.query("ROLLBACK");
      return { status: "has_bookings" };
    }

    // Delete event
    await client.query(
      `DELETE FROM events
       WHERE id = $1`,
      [id]
    );

    await client.query("COMMIT");

    return { status: "deleted" };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};
