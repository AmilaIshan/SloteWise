import { Request, Response, } from "express"

export function notFoundHandler(
    req: Request,
    res: Response,
) {
    res.status(404).json({
        success: false,
        status: 404,
        message: `Route ${req.originalUrl} was not found.`
    })
}