import AppError from "../../utils/AppError";
import { eventRepository, type UpdateEventPayload } from "./event.repository";

interface CreateEventPayload {
    title: string,
    description: string;
    category: string;
    date: string;
    location: string;
    total_seats: number;
    price: number;
}

const createEvent = async (payload: CreateEventPayload, organizerId: number) => {
    const {
        title,
        description,
        category,
        date,
        location,
        total_seats,
        price,
    } = payload;

    if (total_seats <= 0) {
        throw new AppError(400, "Total seats must be a positive integer")
    }

    if (price < 0) {
        throw new AppError(400, "Price cannot be negative")
    };

    const newEvent = await eventRepository.createEvent({
        title,
        description,
        category,
        date,
        location,
        total_seats,
        price,
        organizer_id: organizerId,

    })
    return newEvent;


}

const getAllEvents = async () => {
    const events = await eventRepository.getAllEvents();

    return events;
};


const getEventById = async (id: any) => {
    const eventId = Number(id);

    if (!Number.isInteger(eventId) || eventId <= 0) {
        throw new AppError(400, "Invalid event ID");
    }

    const event = await eventRepository.getEventById(eventId);

    if (!event) {
        throw new AppError(404, "Event not found");
    }

    return event;
};

const updateEvent = async (
    id: any,
    payload: UpdateEventPayload,
    organizerId: number
) => {
    const eventId = Number(id);


    if (!Number.isInteger(eventId) || eventId <= 0) {
        throw new AppError(400, "Invalid event ID");
    }


    const event = await eventRepository.getEventById(eventId);

    if (!event) {
        throw new AppError(404, "Event not found");
    }


    if (event.organizer_id !== organizerId) {
        throw new AppError(403, "You cannot update this event");
    }


    if (Object.keys(payload).length === 0) {
        throw new AppError(400, "At least one field is required");
    }


    if (
        payload.total_seats !== undefined &&
        (!Number.isInteger(payload.total_seats) || payload.total_seats <= 0)
    ) {
        throw new AppError(400, "Total seats must be a positive integer");
    }


    if (
        payload.price !== undefined &&
        (typeof payload.price !== "number" || payload.price < 0)
    ) {
        throw new AppError(400, "Price cannot be negative");
    }

    const updatedEvent = await eventRepository.updateEvent(
        eventId,
        payload
    );

    return updatedEvent;
};

const deleteEvent = async (
    id: any,
    organizerId: number
) => {
    const eventId = Number(id);

    if (!Number.isInteger(eventId) || eventId <= 0) {
        throw new AppError(400, "Invalid event ID");
    }

    const event = await eventRepository.getEventById(eventId);

    if (!event) {
        throw new AppError(404, "Event not found");
    }

    if (event.organizer_id !== organizerId) {
        throw new AppError(403, "You cannot delete this event");
    }

    const isBookings =
        await eventRepository.isConfirmedBookings(eventId)

    if (isBookings) {
        throw new AppError(
            400,
            "Cannot delete event with confirmed bookings"
        );
    }

    await eventRepository.deleteEvent(eventId);

    return true;
};



export const eventService = {
    createEvent,
    getAllEvents,
    getEventById,
    updateEvent,
    deleteEvent
}