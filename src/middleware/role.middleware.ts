import type { NextFunction, Request, Response } from "express";
import AppError from "../utils/AppError";

const authorizeRoles = (...rolesAllowed:('attendee' | 'organizer')[])=>{
    return (req:Request, res:Response, next:NextFunction)=>{
        if(!req.user){
            return next(new AppError(401, "Unauthorized access"))
        }

        if(!rolesAllowed.includes(req.user.role)){
            return next(new AppError(403, "Forbidden: You do not have permission"));
        }
        next()
    }
}

export default authorizeRoles;