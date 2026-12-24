import { Request, Response } from 'express';
import * as resourceService from "./resource.service.js"
import { AppError } from '../../utils/app-error.js';


// create resource
export async function createResourceController(
    req: Request,
    res: Response
) {

    const tenantId = req.params.tenantId;

    if (typeof tenantId != 'string') {
        throw new AppError("Invalid tenant id", 400)
    }

    const resource = await resourceService.createResource(
        req.body,
        tenantId
    )

    res.status(200).json({
        success: true,
        data: resource
    });
}

// get resource
export async function getResourceController(
    req: Request,
    res: Response
) {
    const tenantId = req.params.tenantId;

    if (typeof tenantId != 'string') {
        throw new AppError("Invalid tenant id", 400)
    }
    const resources = await resourceService.getResource(tenantId)

    res.status(200).json({
        success: true,
        data: resources
    })
}

// get specific resource
export async function getSpecificResourceController(
    req: Request,
    res: Response
) {
    const tenantId = req.params.tenantId;
    const resourceId = req.params.resourceId;

    if (typeof tenantId != 'string' || typeof resourceId != 'string') {
        throw new AppError("Invalid tenant id or resource id", 400)
    }

    const resource = await resourceService.getSpecificResource(tenantId, resourceId)

    res.status(201).json({
        success: true,
        data: resource
    })
}

// update resource
export async function updateResourceController(
    req: Request,
    res: Response
) {
    const tenantId = req.params.tenantId;
    const resourceId = req.params.resourceId;

    if (typeof tenantId != 'string' || typeof resourceId != 'string') {
        throw new AppError("Invalid tenant id or resource id", 400)
    }

    const resource = await resourceService.udpatedResource(
        req.body,
        tenantId,
        resourceId
    )

    res.status(200).json({
        success: true,
        data: resource
    })
}

// toggleActivation
export async function deactivateResourceController(
    req: Request,
    res: Response
) {
    const tenantId = req.params.tenantId;
    const resourceId = req.params.resourceId;

    if (typeof tenantId != 'string' || typeof resourceId != 'string') {
        throw new AppError("Invalid tenant id or resource id", 400)
    }

    const resource = await resourceService.deactivateResource(
        tenantId,
        resourceId
    )

    res.status(200).json({
        success: true,
        data: resource
    })
}

export async function activateResourceController(
    req: Request,
    res: Response
) {
    const tenantId = req.params.tenantId;
    const resourceId = req.params.resourceId;

    if (typeof tenantId != 'string' || typeof resourceId != 'string') {
        throw new AppError("Invalid tenant id or resource id", 400)
    }

    const resource = await resourceService.activateResource(
        tenantId,
        resourceId
    )

    res.status(200).json({
        success: true,
        data: resource
    })
}