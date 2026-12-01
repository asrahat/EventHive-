
import dotenv from "dotenv";
import path from "path";
import type jwt from "jsonwebtoken";
dotenv.config({
    path: path.join(process.cwd(), ".env"),
});

const config = {
    port: 8000,
    connection_string: process.env.DATABASE_URL as string,
    jwt_secret: process.env.JWT_SECRET as string,
    jwt_expires_in:(process.env.JWT_EXPIRES_IN || "7d") as jwt.SignOptions["expiresIn"],
};

export default config;