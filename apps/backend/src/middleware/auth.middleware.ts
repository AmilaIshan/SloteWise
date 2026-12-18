import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/app-error.js';
import { verifyToken } from '../utils/jwt.js';
import prisma from '../libs/prisma.js';
import z from 'zod';
import { MembershipRole } from '../generated/prisma/enums.js';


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

export async function requireTenantMembership(
    req: Request,
    res: Response,
    next: NextFunction
) {
    const tenantId = req.params.tenantId;
    const userId = req.user?.id;



    if (typeof tenantId != "string") {
        throw new AppError("Invalid tenant id ", 400)
    }

    if (typeof userId != "string") {
        throw new AppError("Missing authentication", 401)
    }

    const tenantIdSchema = z.string().uuid();
    const result = tenantIdSchema.safeParse(tenantId)

    if (!result.success) {
        throw new AppError("Invalid tenant ID", 400);
    }

    const isMember = await prisma.membership.findUnique({
        where: {
            userId_tenantId: {
                userId,
                tenantId
            }
        }
    })

    if (!isMember) {
        throw new AppError("You are not a member of this tenant", 403)
    }

    req.member = isMember;

    next();
}

export function requireTenantRole(allowedRoles: MembershipRole[]) {
    return function (
        req: Request,
        res: Response,
        next: NextFunction
    ): void {
        const membership = req.member;

        if (!membership) {
            throw new AppError("Tenant membership required", 403)
        }

        const role = membership.role;

        if (!allowedRoles.includes(role)) {
            throw new AppError("You do not have permission to perform this action", 403)
        };

        next();
    }

}