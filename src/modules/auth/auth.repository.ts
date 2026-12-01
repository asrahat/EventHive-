import { pool } from "../../config/db";

interface CreateUserPayload {
    name: string,
    email: string,
    password: string,
    role: 'attendee' | 'organizer'
}
const findUserByEmail = async (email: string) => {
    const result = await pool.query(`
        SELECT * FROM users WHERE email=$1   
    `, [email]);
    
    return result.rows[0]
}

const createUser = async (payload: CreateUserPayload) => {
const { name, email, password, role } = payload;
    const result = await pool.query(
        `
    INSERT INTO users (name, email, password, role)
    VALUES ($1,$2,$3,$4)
    RETURNING id, name, email, role, created_at, updated_at`
        , [name, email, password, role]);
        console.log(result.rows);
        return result.rows[0]
}

export const authRepository={
    findUserByEmail,
    createUser
}