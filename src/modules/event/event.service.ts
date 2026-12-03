import AppError from "../../utils/AppError";
import { createEvent, deleteEvent, getAllEvents, getEventById, updateEvent } from "./event.repository";
import { createEventData, UpdateEventData } from "./event.types";

export const createEventService = async (
    eventData: createEventData,
    organizerId: number
) =>
 {
    const eventDate = new Date(eventData.date);

    if(Number.isNaN(eventDate.getTime())) {
        throw new AppError(400, "invalid event data");
    }

    if (eventDate <= new Date()) {
        throw new AppError(400, "event date must be in the future");
    }

    if(eventData.price < 0 ) {
        throw new AppError(400, "event price cannot be negative")
    }

    const newEvent = await createEvent(eventData, organizerId);

    return newEvent;

}


export const getAllEventsService = async (search?: string) => {
  const events = await getAllEvents(search?.trim());

  return events;
};


export const getEventByIdService = async (id: number) => {
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError(400, "Invalid event ID");
  }

  const event = await getEventById(id);

  if (!event) {
    throw new AppError(404, "Event not found");
  }

  return event;
};


export const updateEventService = async (
  id: number,
  eventData: UpdateEventData,
  organizerId: number
) => {
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError(400, "Invalid event ID");
  }

  if (Object.keys(eventData).length === 0) {
    throw new AppError(400, "At least one field is required");
  }

  if (eventData.date !== undefined) {
    const eventDate = new Date(eventData.date);

    if (Number.isNaN(eventDate.getTime())) {
      throw new AppError(400, "Invalid event date");
    }

    if (eventDate <= new Date()) {
      throw new AppError(400, "Event date must be in the future");
    }
  }

  if (
    eventData.total_seats !== undefined &&
    eventData.total_seats <= 0
  ) {
    throw new AppError(400, "Total seats must be greater than zero");
  }

  if (eventData.price !== undefined && eventData.price < 0) {
    throw new AppError(400, "Event price cannot be negative");
  }

  const updatedEvent = await updateEvent(
    id,
    eventData,
    organizerId
  );

  if (!updatedEvent) {
    const existingEvent = await getEventById(id);

    if (!existingEvent) {
      throw new AppError(404, "Event not found");
    }

    throw new AppError(403, "You are not allowed to update this event");
  }

  return updatedEvent;
};

export const deleteEventService = async (
  id: number,
  organizerId: number
) => {
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError(400, "Invalid event ID");
  }

  const result = await deleteEvent(id, organizerId);

  if (result.status === "not_found") {
    throw new AppError(404, "Event not found");
  }

  if (result.status === "forbidden") {
    throw new AppError(
      403,
      "You are not allowed to delete this event"
    );
  }

  if (result.status === "has_bookings") {
    throw new AppError(
      400,
      "Cannot delete an event with confirmed bookings"
    );
  }

  return true;
};