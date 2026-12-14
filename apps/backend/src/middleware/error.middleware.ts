import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/app-error.js';
import * as z from "zod";

export function errorHandler(
    err: Error,
    req: Request,
    res: Response,
    next: NextFunction
) {

    console.log("Error constructor:", err.constructor.name);
    console.log("Is ZodError:", err instanceof z.ZodError);
    console.log("Error:", err);

    if (err instanceof AppError) {
        return res.status(err.statusCode).json({
            success: false,
            message: err.message
        });
    }

    if (err instanceof z.ZodError) {
        return res.status(400).json({
            success: false,
            message: "Validation failed",
            error: err.issues
        });
    }

    console.error(err);

    console.log("Error constructor:", err.constructor.name);
    console.log("Is ZodError:", err instanceof z.ZodError);
    console.log("Error:", err);

    return res.status(500).json({
        success: false,
        message: "Internal server error."
    });
}