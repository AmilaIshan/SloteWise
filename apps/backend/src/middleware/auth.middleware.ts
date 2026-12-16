import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/app-error.js';
import { verifyToken } from '../utils/jwt.js';
import prisma from '../libs/prisma.js';

export async function protect(
    req: Request,
    res: Response,
    next: NextFunction
) {
    const cookie = req.cookies.userCookie

    if (!cookie) {
        throw new AppError("Unauthorized request", 401)
    }


    let validate;

    try {
        validate = verifyToken(cookie);
    } catch (error) {
        throw new AppError("Invalid or expired token", 401);
    }
    if (!validate) {
        throw new AppError('Verification failed', 401)
    }

    const id = validate.userId;
    const user = await prisma.user.findUnique({
        where: {
            id: id
        }
    })

    if (!user) {
        throw new AppError("User does not exists", 401)
    }

    const { passwordHash, ...safeUser } = user;

    req.user = safeUser;

    next()

}