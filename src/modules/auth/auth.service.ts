import jwt, { type SignOptions } from "jsonwebtoken";
import AppError from "../../utils/AppError";
import { authRepository } from "./auth.repository";
import bcrypt from 'bcrypt'
import config from "../../config/env";
interface SignUpPayload {
    name: string,
    email: string,
    password: string,
    role: 'attendee' | 'organizer'
}


// signup
const signUp = async (payload: SignUpPayload) => {
    const { name, email, password, role = 'attendee' } = payload;

    const existingUser = await authRepository.findUserByEmail(email);

    if (existingUser) {
        throw new AppError(409, 'Email already exists')
    }

    const hashPassword = await bcrypt.hash(password, 10);


    const createNewUser = await authRepository.createUser({
        name,
        email,
        password: hashPassword,
        role
    })
    return createNewUser;


}

// login

const logIn = async (email: string, password: string) => {
    const user = await authRepository.findUserByEmail(email)

    if (!user) {
        throw new AppError(401, "Invalid email or password")
    }

    const isPasswordMatched = await bcrypt.compare(password, user.password);

    if (!isPasswordMatched) {
        throw new AppError(401, "Invalid email or password");
    }


    const jwtPayload = {
        id: user.id,
        role: user.role,
    }
    const options: SignOptions = {
        expiresIn: "7d",
    };
    const token = jwt.sign(jwtPayload, config.jwt_secret, options)

    return {
        token, user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role
        }
    }

}



export const authService = {
    signUp,
    logIn
}