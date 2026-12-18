import { Request, Response } from "express";
import { createTenant } from './tenant.service.js'
import { AppError } from "../../utils/app-error.js";

export async function tenantController(
    req: Request,
    res: Response
): Promise<void> {
    const id = req.user?.id
    const name = req.body.name

    if (!id) {
        throw new AppError("Unathorized request", 403)
    }

    const tenant = await createTenant(id, name)

    res.status(201).json({
        success: true,
        message: "Tenant Created successfully",
        data: {
            id: tenant.tenant.id,
            name: tenant.tenant.name,
            slug: tenant.tenant.slug,
            timezone: tenant.tenant.timezone,
            role: tenant.membership.role
        }
    })
}