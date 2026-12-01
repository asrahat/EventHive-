import type { ErrorRequestHandler } from "express";
import AppError from "../utils/AppError";

const globalErrorHandler: ErrorRequestHandler = (error, req, res, next) => {


    const statusCode = error instanceof AppError ? error.statusCode : 500;


    const message = error instanceof AppError ? error.message : "Internal Server Error";


    res.status(statusCode).json({
        success: false,
        message
    })
}

export default globalErrorHandler;