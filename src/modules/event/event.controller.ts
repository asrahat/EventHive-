import type { Request, Response } from "express";
import { eventService } from "./event.service";
import AppError from "../../utils/AppError";

const createEvent = async (req: Request, res: Response) => {
    console.log(req);

    if (!req.user) {
        throw new AppError(401, "Unauthorized access");
    }
    const event = await eventService.createEvent(
        req.body,
        req.user.id
    );

    res.status(201).json({
        success: true,
        message: "Event created successfully",
        data: event,
    });
}
const getAllEvents = async (req: Request, res: Response) => {
    const events = await eventService.getAllEvents();

    res.status(200).json({
        success: true,
        message: "Events retrieved successfully",
        data: events,
    });
}


const getEventById = async (req: Request, res: Response) => {
    const event = await eventService.getEventById(req.params.id);

    res.status(200).json({
        success: true,
        message: "Event retrived successfully",
        data: event
    })
}


const updateEvent = async (req: Request, res: Response) => {

    if (!req.user) {
        throw new AppError(401, "Unauthorized access");
    }

    const updatedEvent = await eventService.updateEvent(
        req.params.id,
        req.body,
        req.user.id
    );

    res.status(200).json({
        success: true,
        message: "Event updated successfully",
        data: updatedEvent,
    });

}


const deleteEvent = async (req: Request, res: Response) => {
 if (!req.user) {
    throw new AppError(401, "Unauthorized access");
  }

  await eventService.deleteEvent(
    req.params.id,
    req.user.id
  );

  res.status(200).json({
    success: true,
    message: "Event deleted successfully",
    data: null,
  });

}

export const eventController = {
    createEvent,
    getAllEvents,
    getEventById,
    updateEvent,
    deleteEvent
}