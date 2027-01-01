import { Request, Response } from 'express';
import * as serviceResourceServices from './service-resource.service.js'
import { AppError } from '../../utils/app-error.js';


// create service-resource
export async function createServiceResourceController(
    req: Request,
    res: Response
) {
    const { tenantId } = req.params;
    const { serviceId, resourceId } = req.body;

    if (typeof tenantId != "string" || typeof serviceId != "string" || typeof resourceId != "string") {
        throw new AppError("Invalid Tenant Id", 400)
    }

    const serviceResource = await serviceResourceServices.createServiceResource({
        tenantId,
        serviceId,
        resourceId
    })

    res.status(201).json({
        success: true,
        data: serviceResource
    })
}



// get service-resource
export async function getServiceResourceController(
    req: Request,
    res: Response
) {
    const { tenantId } = req.params;

    if (typeof tenantId != "string") {
        throw new AppError("Invalid Tenant Id", 400)
    }

    const getServiceResource = await serviceResourceServices.getServiceResource(tenantId)

    res.status(200).json({
        success: true,
        data: getServiceResource
    })
}


// get specific service-resource
export async function getSpecificServiceResourceController(
    req: Request,
    res: Response
) {

    const { tenantId, serviceId, resourceId } = req.params;

    if (
        typeof tenantId !== "string" ||
        typeof serviceId !== "string" ||
        typeof resourceId !== "string"
    ) {
        throw new AppError("Invalid IDs", 400);
    }

    const getSpecificServiceResource = await serviceResourceServices.getSpecificServiceResource({
        tenantId,
        serviceId,
        resourceId
    })

    if (!getSpecificServiceResource) {
        throw new AppError("Service-resource assignment not found", 404);
    }

    res.status(200).json({
        success: true,
        data: getSpecificServiceResource
    })
}

// remove service-resource
export async function removeServiceResourceController(
    req: Request,
    res: Response
) {
    const { tenantId, serviceId, resourceId } = req.params;

    if (typeof tenantId != "string" || typeof serviceId != "string" || typeof resourceId != "string") {
        throw new AppError("Invalid Tenant Id", 400)
    }

    const removed = await serviceResourceServices.removeServiceResource({
        tenantId,
        serviceId,
        resourceId
    });

    res.status(200).json({
        success: true,
        data: removed
    });
}
