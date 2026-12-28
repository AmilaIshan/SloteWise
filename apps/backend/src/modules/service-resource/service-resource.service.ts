import prisma from "../../libs/prisma.js";
import { AppError } from "../../utils/app-error.js";
import { Prisma } from "../../generated/prisma/client.js";


type ServiceResource = {
    tenantId: string,
    serviceId: string,
    resourceId: string
}




// create service-resource
export async function createServiceResource(
    data: ServiceResource
) {
    try {


        const { tenantId, serviceId, resourceId } = data;

        return prisma.$transaction(async (tx) => {
            const service = await tx.service.findFirst({
                where: {
                    id: serviceId,
                    tenantId,
                    isActive: true
                }
            });

            if (!service) {
                throw new AppError("Service not found or inactive", 404);
            }

            const resource = await tx.resource.findFirst({
                where: {
                    id: resourceId,
                    tenantId,
                    isActive: true
                }
            });

            if (!resource) {
                throw new AppError("Resource not found or inactive", 404);
            }

            return tx.serviceResource.create({
                data: {
                    tenantId,
                    serviceId,
                    resourceId
                }
            });


        });
    } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError &&
            error.code === "P2002"
        ) {
            throw new AppError("Resource already assigned to this service", 409)
        }
    }
}




// get service-resource
export async function getServiceResource(
    tenantId: string
) {

    if (typeof tenantId != "string") {
        throw new AppError("Invalide tenant or resource or service Id", 400)
    }

    const getServiceResource = await prisma.serviceResource.findMany({
        where: {

            tenantId,

        }
    })

    return getServiceResource;
}


// get specific service-resource
export async function getSpecificServiceResource(
    data: ServiceResource
) {
    const { tenantId, resourceId, serviceId } = data

    if (typeof tenantId != "string" || typeof resourceId != "string" || typeof serviceId != "string") {
        throw new AppError("Invalide tenant or resource or service Id", 400)
    }

    const getSpecificServiceResource = await prisma.serviceResource.findUnique({
        where: {
            tenantId_serviceId_resourceId: {

                tenantId,
                serviceId,
                resourceId
            }

        }
    })

    return getSpecificServiceResource;
}


// remove service-resource
export async function removeServiceResource(
    data: ServiceResource
) {
    try {


        const { tenantId, resourceId, serviceId } = data

        if (typeof tenantId != "string" || typeof resourceId != "string" || typeof serviceId != "string") {
            throw new AppError("Invalide tenant or resource or service Id", 400)
        }

        const removeServiceResource = await prisma.serviceResource.delete({
            where: {
                tenantId_serviceId_resourceId: {

                    tenantId,
                    serviceId,
                    resourceId
                }

            }
        })

        return removeServiceResource;
    } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError &&
            error.code === "P2025"
        ) {
            throw new AppError("Service-resource assignment not found", 404)
        }
        throw error;
    }
}