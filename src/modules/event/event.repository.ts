import { pool } from "../../config/db";
import AppError from "../../utils/AppError";

interface Event {
    id: number;
    title: string;
    description: string;
    category: string;
    date: string;
    location: string;
    total_seats: number;
    available_seats: number;
    price: number;
    organizer_id: number;
    created_at: Date;
    updated_at: Date;
}

interface CreateEventPayload {
    title: string;
    description: string;
    category: string;
    date: string;
    location: string;
    total_seats: number;
    price: number;
    organizer_id: number;
}

export interface UpdateEventPayload {
    title?: string;
    description?: string;
    category?: string;
    date?: string;
    location?: string;
    total_seats?: number;
    price?: number;
}

const createEvent = async (payload: CreateEventPayload) => {
    const { title, description, category, date, location, total_seats, price, organizer_id } = payload;

    const result = await pool.query(`
        INSERT INTO events(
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

        VALUES($1, $2, $3, $4, $5, $6, $6, $7, $8) RETURNING*
        `, [title,
        description,
        category,
        date,
        location,
        total_seats,
        price,
        organizer_id])

    return result.rows[0]
}

const getAllEvents = async () => {
    const result = await pool.query(
        `SELECT * FROM events
         ORDER BY created_at DESC`
    )
    return result.rows
}


const getEventById = async (id: number) => {
    const eventResult = await pool.query(`
    SELECT * FROM events WHERE id = $1
    `, [id]);

    const event = eventResult.rows[0];

    const organizerResult = await pool.query(`
        SELECT id, name, email FROM users WHERE id=$1
        `, [event.organizer_id]);

    return { ...event, organizer: organizerResult.rows[0] }
}


const updateEvent = async (
    id: number,
    payload: UpdateEventPayload
) => {
    const db = await pool.connect();

    try {
        await db.query("BEGIN");


        const eventResult = await db.query(
            `SELECT id FROM events
             WHERE id = $1
             FOR UPDATE`,
            [id]
        );

        if (!eventResult.rows[0]) {
            throw new AppError(404, "Event not found");
        }


        const bookingResult = await db.query(
            `SELECT COALESCE(SUM(tickets_booked), 0) AS sold_tickets
             FROM bookings
             WHERE event_id = $1
             AND status = 'confirmed'`,
            [id]
        );

        const soldTickets = Number(bookingResult.rows[0].sold_tickets);

      
        if (
            payload.total_seats !== undefined &&
            payload.total_seats < soldTickets
        ) {
            throw new AppError(
                400,
                "Total seats cannot be less than confirmed tickets"
            );
        }

        
        const result = await db.query(
            `UPDATE events
             SET
                title = COALESCE($1, title),
                description = COALESCE($2, description),
                category = COALESCE($3, category),
                date = COALESCE($4, date),
                location = COALESCE($5, location),
                total_seats = COALESCE($6, total_seats),
                price = COALESCE($7, price),
                available_seats = CASE
                    WHEN $6 IS NOT NULL THEN $6 - $8
                    ELSE available_seats
                END,
                updated_at = CURRENT_TIMESTAMP
             WHERE id = $9
             RETURNING *`,
            [
                payload.title ?? null,
                payload.description ?? null,
                payload.category ?? null,
                payload.date ?? null,
                payload.location ?? null,
                payload.total_seats ?? null,
                payload.price ?? null,
                soldTickets,
                id
            ]
        );

        await db.query("COMMIT");

        return result.rows[0];

    } catch (error) {
        await db.query("ROLLBACK");
        throw error;

    } finally {
        db.release();
    }
};



const getConfirmedTickets = async (eventId: number) => {
    const result = await pool.query(`
        SELECT COALESCE(SUM(tickets_booked), 0) AS total_booked FROM bookings WHERE event_id = $1 AND status = 'confirmed'
        `, [eventId]);

    return Number(result.rows[0].total_booked)

}


const isConfirmedBookings = async (eventId: number) => {
    const result = await pool.query( `SELECT id FROM bookings
     WHERE event_id = $1
     AND status = 'confirmed'
     LIMIT 1`, [eventId])

    return result.rows.length > 0
}

const deleteEvent = async (id: number) => {
    const result = await pool.query(
        `DELETE FROM events
     WHERE id = $1
     RETURNING *`,
        [id]
    )
    return result.rows[0]
}

export const eventRepository = {
    createEvent,
    getAllEvents,
    getEventById,
    updateEvent,
    getConfirmedTickets,
    isConfirmedBookings,
    deleteEvent
}