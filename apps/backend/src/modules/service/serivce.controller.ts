import { Request, Response } from 'express';
import * as workService from './serivce.service.js';
import { AppError } from '../../utils/app-error.js';



// create service
export async function createServiceController(
    req: Request,
    res: Response,
) {
    const tenantId = req.params.tenantId
    if (typeof tenantId != 'string') {
        throw new AppError("Invalid tenant Id", 400)
    }
    const service = await workService.createService(
        req.body,
        tenantId
    )

    res.status(201).json({
        success: true,
        data: service
    })
}

// Get service
export async function getServiceController(
    req: Request,
    res: Response,
) {
    const tenantId = req.params.tenantId
    if (typeof tenantId != 'string') {
        throw new AppError("Invalid tenant Id", 400)
    }
    const services = await workService.getServices(tenantId)

    res.status(200).json({
        success: true,
        data: services
    })
}

// Get specific service
export async function getSpecificServiceController(
    req: Request,
    res: Response,
) {
    const tenantId = req.params.tenantId
    const serviceId = req.params.serviceId

    if (typeof tenantId != 'string' || typeof serviceId != 'string') {
        throw new AppError("Invalid tenantId or serviceId", 400)
    }
    const service = await workService.getSpecificService(
        tenantId,
        serviceId
    )

    res.status(200).json({
        success: true,
        data: service
    })
}

// Update service
export async function updateServiceController(
    req: Request,
    res: Response,
) {
    const tenantId = req.params.tenantId
    const serviceId = req.params.serviceId

    if (typeof tenantId != 'string' || typeof serviceId != 'string') {
        throw new AppError("Invalid tenantId or serviceId", 400)
    }
    const updatedService = await workService.updateService(
        tenantId,
        serviceId,
        req.body
    )

    res.status(202).json({
        success: true,
        data: updatedService
    })

}

// Deactivate service
export async function deactivateServiceController(
    req: Request,
    res: Response,
) {
    const tenantId = req.params.tenantId
    const serviceId = req.params.serviceId

    if (typeof tenantId != 'string' || typeof serviceId != 'string') {
        throw new AppError("Invalid tenantId or serviceId", 400)
    }
    const service = await workService.deactivateService(
        tenantId,
        serviceId
    )

    res.status(200).json({
        success: true,
        data: service
    })
}