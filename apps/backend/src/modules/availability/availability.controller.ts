import { Request, Response } from 'express'
import { getAvailability } from './availability.service.js'
import { AppError } from '../../utils/app-error.js';

export async function availabilityController(
    req: Request,
    res: Response
) {
    const tenantId = req.params.tenantId;
    const resourceId = req.params.resourceId;
    const serviceId = req.params.serviceId;
    const requestedDate = req.query.requestedDate;

    if (typeof tenantId != "string" || typeof resourceId != "string" || typeof serviceId != "string" || typeof requestedDate != "string") {
        throw new AppError("Invalid Id", 400)
    }

    const slots = await getAvailability(
        tenantId,
        resourceId,
        serviceId,
        requestedDate
    )

    res.status(200).json({
        success: true,
        data: slots
    })
}