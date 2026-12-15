import { Request, Response } from 'express';
import { registerUser, loginUser } from './auth.service.js';
import { appendFile } from 'node:fs';
import { AppError } from '../../utils/app-error.js';
import { success } from 'zod';

export async function registerController(
    req: Request,
    res: Response
): Promise<void> {
    const user = await registerUser(req.body);

    res.status(201).json({
        message: "Registration successful",
        data: {
            id: user.id,
            fullName: user.fullName,

        }
    })
}

export async function loginController(
    req: Request,
    res: Response
): Promise<void> {
    const user = await loginUser(req.body)
    res.cookie('userCookie', user.token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 15 * 60 * 1000
    })
    res.status(200).json({
        message: "Login successful",
        data: {
            user
        }
    })
}

export async function getCurrentUser(
    req: Request,
    res: Response
): Promise<void> {
    const user = req.user;
    if (!user) {
        throw new AppError("User does not exist", 401)
    }

    res.status(200).json({
        success: true,
        message: "User retrieved successfully",
        data: {
            id: user.id,
            fullName: user.fullName,
            email: user.email
        }
    })
}

export function logoutController(
    req: Request,
    res: Response
) {
    res.clearCookie('userCookie', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
    })

    res.status(200).json({
        success: true,
        message: "Logout successful"
    })
}