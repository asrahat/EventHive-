import { Pool } from "pg";
import config from "./env";

export const pool = new Pool({
  connectionString: config.connection_string,

});


export const initDB = async () => {
    try {

        // User

        await pool.query(`
            CREATE TABLE IF NOT EXISTS users(
                id SERIAL PRIMARY KEY,
                name VARCHAR(255), 
                email VARCHAR(255) UNIQUE ,
                password VARCHAR(255) ,
                role VARCHAR(20) DEFAULT 'attendee',
                CHECK (role IN ('attendee', 'organizer')),
                created_at TIMESTAMP DEFAULT NOW(),
                updated_at TIMESTAMP DEFAULT NOW()
            )    
        `)

        // event

        await pool.query(`
            CREATE TABLE IF NOT EXISTS events (
                id SERIAL PRIMARY KEY,
                title VARCHAR(255),  
                description TEXT,
                category VARCHAR(100) ,
                date DATE,
                location VARCHAR(255),
                total_seats INTEGER CHECK (total_seats > 0),
                available_seats INTEGER,
                price NUMERIC(10, 2) CHECK (price >= 0),
                organizer_id INTEGER REFERENCES users(id),
                created_at TIMESTAMP DEFAULT NOW(),
                updated_at TIMESTAMP DEFAULT NOW(),
                CHECK (
                    available_seats >= 0
                    AND available_seats <= total_seats
                 )
            )    
        `)

        // booking
        
          await pool.query(`
            CREATE TABLE IF NOT EXISTS bookings  (
                id SERIAL PRIMARY KEY,
                event_id  INTEGER REFERENCES events(id) ON DELETE CASCADE, 
                attendee_id INTEGER REFERENCES users(id),
                tickets_booked INTEGER,
                total_price NUMERIC(10, 2),
                status VARCHAR(20) DEFAULT 'confirmed',
                CHECK (status IN ('confirmed', 'cancelled')),
                created_at TIMESTAMP DEFAULT NOW(),
                updated_at TIMESTAMP DEFAULT NOW()
            )    
            `)
            console.log("Database tables initialized successfully!");





    } catch (error) {
        console.error("Database initialization failed:", error);
        throw error;
    }
}