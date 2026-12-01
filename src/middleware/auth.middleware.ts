import type { NextFunction, Request, Response } from "express";
import AppError from "../utils/AppError";
import jwt from 'jsonwebtoken';
import config from "../config/env";

const authMiddleware= (req:Request, res:Response, next:NextFunction)=>{
    const authHeader = req.headers.authorization;
    // console.log(authHeader);

    if(!authHeader){
        return next(new AppError(401,"Unauthorized access"))
    }


    const token = authHeader.replace(/^Bearer\s+/i, "").trim();
    if(!token){
        return next(new AppError(401, "Unauthorized access"))
    }

    try {
        const decoded = jwt.verify(token, config.jwt_secret);


        if(typeof decoded ==='string' || typeof decoded.id !== 'number' || decoded.role !== 'attendee' && decoded.role !== 'organizer'){
            return next(new AppError(401, "Invalid token"))
        }

        req.user = {
            id: decoded.id,
            role:decoded.role
        };
        next()

    } catch (error) {
         return next(new AppError(401, "Invalid or expired token"));
    }
}

export default authMiddleware;