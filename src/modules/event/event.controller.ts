import { NextFunction, Request, Response } from "express";
import { createEventService, deleteEventService, getAllEventsService, getEventByIdService, updateEventService } from "./event.service";
import { createEventValidationSchema, updateEventValidationSchema } from "./event.validation";


export const createEventController = async (
    req: Request,
    res: Response,
    next: NextFunction
) =>{
    try {
        // validate request body
        const validatedData = createEventValidationSchema.parse(req.body);

        // get organizer ID from authenticated user
        const organizerID = req.user!.id;

        // call service
        const newEvent = await createEventService(validatedData, organizerID);

        // send response
        res.status(201).json({
            success: true,
            message: "event created successfully",
            data: newEvent,
        });

    } catch (error) {
        next(error)
    }

}


export const getAllEventsController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const search = req.query.search as string | undefined;

    const events = await getAllEventsService(search);

    res.status(200).json({
      success: true,
      message: "Events retrieved successfully",
      data: events,
    });
  } catch (error) {
    next(error);
  }
};


export const getEventByIdController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const id = Number(req.params.id);

    const event = await getEventByIdService(id);

    res.status(200).json({
      success: true,
      message: "Event retrieved successfully",
      data: event,
    });
  } catch (error) {
    next(error);
  }
};


export const updateEventController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const id = Number(req.params.id);

    const validatedData = updateEventValidationSchema.parse(req.body);

    const organizerId = req.user!.id;

    const updatedEvent = await updateEventService(
      id,
      validatedData,
      organizerId
    );

    res.status(200).json({
      success: true,
      message: "Event updated successfully",
      data: updatedEvent,
    });
  } catch (error) {
    next(error);
  }
};


export const deleteEventController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const id = Number(req.params.id);

    const organizerId = req.user!.id;

    await deleteEventService(id, organizerId);

    res.status(200).json({
      success: true,
      message: "Event deleted successfully",
      data: null,
    });
  } catch (error) {
    next(error);
  }
};