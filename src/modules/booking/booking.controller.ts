import type { Request, Response } from "express";
import { bookingService } from "./booking.service";

const createBooking = async (req: Request, res: Response) => {
    const userId = req.user!.id;
    const userRole = req.user!.role;

    const booking = await bookingService.createBooking(
        req.body,
        userId,
        userRole
    );
    res.status(201).json({
        success: true,
        message: "Booking created successfully",
        data: booking,
    });
}



const getMyBookings = async (req: Request, res: Response) => {
    const userId = req.user!.id;

    const bookings = await bookingService.getMyBookings(userId);

    res.status(200).json({
        success: true,
        message: "Bookings retrieved successfully",
        data: bookings,
    });
};


const cancelBooking = async (req: Request, res: Response) => {
    const userId = req.user!.id;

    const booking = await bookingService.cancelBooking(
        req.params.id,
        userId
    );

    res.status(200).json({
        success: true,
        message: "Booking cancelled successfully",
        data: booking,
    });
};

export const bookingController = {
    createBooking,
    getMyBookings,
    cancelBooking
};