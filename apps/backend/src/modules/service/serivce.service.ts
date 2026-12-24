import prisma from "../../libs/prisma.js";
import { AppError } from "../../utils/app-error.js";

type Service = {
    name: string,
    durationMin: number,
    slotStepMin: number,
    bufferMin: number,
    priceCents: number
}

type UpdateService = Partial<Service>;

// Create serivce 
export async function createService(
    data: Service,
    tenantId: string
) {

    const createdService = await prisma.service.create({
        data: {
            ...data,
            tenantId
        }, select: {
            id: true,
            name: true,
            durationMin: true,
            slotStepMin: true,
            bufferMin: true,
            priceCents: true,
            isActive: true
        }
    });

    return createdService;

}

// Get serivce
export async function getServices(
    tenantId: string
) {
    const services = await prisma.service.findMany({
        where: {
            tenantId,
            isActive: true
        }
    });
    return services;
}


// Get specific serivce
export async function getSpecificService(
    tenantId: string,
    serviceId: string
) {
    const service = await prisma.service.findUnique({
        where: {
            tenantId_id: {
                tenantId,
                id: serviceId
            }
        }
    })

    if (!service) {
        throw new AppError("Service not found", 404)
    }

    return service;
}

// Update service
export async function updateService(
    tenantId: string,
    serviceId: string,
    data: UpdateService

) {
    const service = await prisma.service.update({
        where: {
            tenantId_id: {
                tenantId,
                id: serviceId
            }
        }, data
    })

    return service;
}

// Deactivate serive
export async function deactivateService(
    tenantId: string,
    serviceId: string,
) {
    const service = await prisma.service.update({
        where: {
            tenantId_id: {
                tenantId,
                id: serviceId
            }
        }, data: {
            isActive: false
        }
    })

    return service;
}
