import { Request, Response, NextFunction } from "express";
import * as z from "zod";

export function validateSchema<T extends z.ZodType>(schema: T) {

    return (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {

        const result = schema.safeParse(req.body);

        if (!result.success) {
            return next(result.error)
        }

        req.body = result.data;

        next();
    }

}

