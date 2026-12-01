import { pool } from "../../config/db";
import AppError from "../../utils/AppError";


interface CreateBookingPayload {
    event_id: number;
    attendee_id: number;
    tickets_booked: number;
    role: "attendee" | "organizer";
}

const createBooking = async (payload: CreateBookingPayload) => {
    const db = await pool.connect();

    try {
        await db.query('BEGIN');

        const eventResult = await db.query(`
            SELECT
            id,
            organizer_id,
            date,
            price,
            available_seats,
            (date < CURRENT_DATE) AS event_passed
            FROM events
            WHERE id = $1
            FOR UPDATE`,
            [payload.event_id]);

        const event = eventResult.rows[0];


        if (!event) {
            throw new AppError(404, "Event not found");
        };

        if (payload.role === 'organizer' && event.organizer_id === payload.attendee_id) {
            throw new AppError(403, "You cannot book your own event");
        }
        if (event.event_passed) {
            throw new AppError(400, "Event date has passed");
        }

        if (event.available_seats < payload.tickets_booked) {
            throw new AppError(400, "Not enough available seats");
        }

        const totalPrice = Number(event.price) * payload.tickets_booked;

        await db.query(`
                UPDATE events SET available_seats = available_seats - $1,
                updated_at = CURRENT_TIMESTAMP
                WHERE id = $2
            `, [payload.tickets_booked, payload.event_id]);


        const bookingResult = await db.query(
            `INSERT INTO bookings (
        event_id,
        attendee_id,
        tickets_booked,
        total_price,
        status
      )
      VALUES ($1, $2, $3, $4, 'confirmed')
      RETURNING *`,
            [
                payload.event_id,
                payload.attendee_id,
                payload.tickets_booked,
                totalPrice,
            ]
        );
        await db.query("COMMIT");
        return bookingResult.rows[0];

    } catch (error) {
        await db.query("ROLLBACK");
        throw error;
    }
    finally {
        db.release();
    }
}



const getMyBookings = async (userId: number) => {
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
         JOIN events ON bookings.event_id = events.id
         WHERE bookings.attendee_id = $1
         ORDER BY bookings.created_at DESC`,
        [userId]
    );

    return result.rows;
};



const cancelBooking = async (bookingId: number, userId: number) => {
    const db = await pool.connect();

    try {
        await db.query("BEGIN");


        const bookingResult = await db.query(
            `SELECT
        bookings.*,
        (events.date < CURRENT_DATE) AS event_passed
     FROM bookings
     JOIN events ON bookings.event_id = events.id
     WHERE bookings.id = $1
     FOR UPDATE OF bookings`,
            [bookingId]
        );

        const booking = bookingResult.rows[0];

        if (!booking) {
            throw new AppError(404, "Booking not found");
        }


        if (booking.attendee_id !== userId) {
            throw new AppError(403, "You cannot cancel this booking");
        }


        if (booking.status === "cancelled") {
            throw new AppError(409, "Booking is already cancelled");
        }


        if (booking.event_passed) {
            throw new AppError(400, "Event date has passed");
        }


        const updatedBooking = await db.query(
            `UPDATE bookings
             SET status = 'cancelled',
                 updated_at = CURRENT_TIMESTAMP
             WHERE id = $1
             RETURNING *`,
            [bookingId]
        );


        await db.query(
            `UPDATE events
             SET available_seats = available_seats + $1,
                 updated_at = CURRENT_TIMESTAMP
             WHERE id = $2`,
            [booking.tickets_booked, booking.event_id]
        );

        await db.query("COMMIT");

        return updatedBooking.rows[0];

    } catch (error) {
        await db.query("ROLLBACK");
        throw error;

    } finally {
        db.release();
    }
};


export const bookingRepository = {
    createBooking,
    getMyBookings,
    cancelBooking
};