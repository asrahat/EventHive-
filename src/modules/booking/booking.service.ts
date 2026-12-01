import AppError from "../../utils/AppError";
import { bookingRepository } from "./booking.repository";

interface CreateBookingPayload {
    event_id: number;
    tickets_booked: number;
}

const createBooking = async (
    payload: CreateBookingPayload,
    userId: number,
    userRole: "attendee" | "organizer"
) => {
    if (!Number.isInteger(payload.tickets_booked) || payload.tickets_booked <= 0) {
        throw new AppError(400, "Tickets booked must be a positive integer");
    }

    const booking = await bookingRepository.createBooking({ ...payload, attendee_id: userId, role: userRole });

    return booking
}


const getMyBookings = async (userId: number) => {
    const bookings = await bookingRepository.getMyBookings(userId);

    return bookings;
};


const cancelBooking = async (id: any, userId: number) => {
    const bookingId = Number(id);

    if (!Number.isInteger(bookingId) || bookingId <= 0) {
        throw new AppError(400, "Invalid booking ID");
    }

    const booking = await bookingRepository.cancelBooking(
        bookingId,
        userId
    );

    return booking;
};

export const bookingService = {
    createBooking,
    getMyBookings,
    cancelBooking
}; 