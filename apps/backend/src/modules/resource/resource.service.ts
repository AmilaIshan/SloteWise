import prisma from '../../libs/prisma.js';
import { ResourceKind } from '../../generated/prisma/enums.js';

type Resource = {
    name: string,
    kind: ResourceKind
}

type UpdateResource = Partial<Resource>


// create resource
export async function createResource(
    data: Resource,
    tenantId: string
) {
    const createdResource = await prisma.resource.create({
        data: {
            ...data,
            tenantId
        }
    })

    return createdResource;
}


// Get resource
export async function getResource(tenantId: string) {
    const resources = await prisma.resource.findMany({
        where: {
            tenantId,
        }
    });

    return resources;
}


// get specific resource
export async function getSpecificResource(
    tenantId: string,
    resourceId: string
) {
    const specificResource = await prisma.resource.findUnique({
        where: {
            tenantId_id: {
                tenantId,
                id: resourceId
            }
        }
    });

    return specificResource;
}



// update resource
export async function udpatedResource(
    data: UpdateResource,
    tenantId: string,
    resourceId: string
) {
    const updatedResource = await prisma.resource.update({
        where: {
            tenantId_id: {
                tenantId,
                id: resourceId
            }
        }, data
    });

    return updatedResource;
}

// deactivate resource
export async function deactivateResource(
    tenantId: string,
    resourceId: string
) {
    const resource = await prisma.resource.update({
        where: {
            tenantId_id: {
                tenantId,
                id: resourceId
            }
        },
        data: {
            isActive: false
        }
    });

    return resource;
}

export async function activateResource(
    tenantId: string,
    resourceId: string
) {
    const resource = await prisma.resource.update({
        where: {
            tenantId_id: {
                tenantId,
                id: resourceId
            }
        },
        data: {
            isActive: true
        }
    });

    return resource;
}