import prisma from "../../libs/prisma.js";
import { AppError } from "../../utils/app-error.js";
import { MembershipRole } from "../../generated/prisma/enums.js";
import { Membership } from "../../generated/prisma/client.js";
import { success } from "zod";


type workspace = {
    name?: string,
    timezone?: string
}

type addMember = {
    email: string,
    tenantId: string,
    role: MembershipRole
}

type updateMember = {
    userId: string,
    tenantId: string,
    role: MembershipRole
}

type removeMember = {
    userId: string,
    tenantId: string,
}




function generateSlug(name: string): string {
    return name
        .normalize("NFKD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
}


export async function createTenant(
    id: string,
    name: string) {
    const slug = generateSlug(name)

    if (!slug) {
        throw new AppError("Invalid tenant name", 400);
    }

    return await prisma.$transaction(async (tx) => {

        const tenant = await tx.tenant.create({
            data: {
                name: name,
                slug: slug
            }
        });

        const membership = await tx.membership.create({
            data: {
                userId: id,
                tenantId: tenant.id,
                role: "OWNER"
            }
        });

        return {
            tenant,
            membership
        };

    });


}

export async function getTenants() {
    const tenants = await prisma.tenant.findMany();
    return tenants
}

// get tenants where a specific user belongs to
export async function getUsersWorkspace(id: string) {
    const workspace = await prisma.membership.findMany({
        where: {
            userId: id
        },
        select: {
            role: true,
            tenant: {
                select: {
                    id: true,
                    name: true,
                    slug: true,
                    timezone: true
                }
            }
        }
    });

    return workspace;

}

// gets details of a specific tenant
export async function getWorkspace(tenantId: string,) {
    const workspace = await prisma.tenant.findUnique({
        where: {
            id: tenantId
        }
    });

    return workspace;
}

export async function updateWorkspace(tenantId: string, data: workspace) {
    const updatedWorkspace = await prisma.tenant.update({
        where: {
            id: tenantId
        }, data
    });

    return updatedWorkspace;
}

export async function deleteWorkspace(tenantId: string,) {
    return await prisma.tenant.update({
        where: {
            id: tenantId
        }, data: {
            isDeleted: true
        }
    })
}

// ManageMembers

export async function getWorkspaceMember(tenantId: string) {
    const members = await prisma.membership.findMany({
        where: {
            tenantId
        }, select: {
            user: {
                select: {
                    id: true,
                    fullName: true,
                    email: true
                }
            }
        }
    });

    return members
}

export async function addMember(data: addMember) {
    const user = await prisma.user.findUnique({
        where: {
            email: data.email
        }
    });

    if (!user) {
        throw new AppError("invalid user", 400)
    }

    const isMember = await prisma.membership.findUnique({
        where: {
            userId_tenantId: {
                userId: user.id,
                tenantId: data.tenantId
            }
        }
    })

    if (isMember) {
        throw new AppError("Member already exists", 409)
    }

    if (data.role === MembershipRole.OWNER) {
        throw new AppError("You can't assign the OWNER role.", 403)
    }

    const member = await prisma.membership.create({
        data: {
            userId: user.id,
            tenantId: data.tenantId,
            role: data.role
        }
    })

    return member;

}

export async function updateMember(data: updateMember) {

    if (data.role === MembershipRole.OWNER) {
        throw new AppError("Cannot change OWNER role", 403)
    }

    const updatedMember = await prisma.membership.update({
        where: {
            userId_tenantId: {
                userId: data.userId,
                tenantId: data.tenantId
            }
        }, data: {
            role: data.role
        }
    })

    return updatedMember;
}

export async function removeMember(data: removeMember) {

    const membership = await prisma.membership.findUnique({
        where: {
            userId_tenantId: {
                userId: data.userId,
                tenantId: data.tenantId
            }
        }
    });

    if (!membership) {
        throw new AppError("Member doesn't exists", 404);
    }

    if (membership.role === "OWNER") {
        const ownerCount = await prisma.membership.count({
            where: {
                tenantId: data.tenantId,
                role: MembershipRole.OWNER
            }
        });

        if (ownerCount <= 1) {
            throw new AppError("Cannot delete the last Owner", 403)
        }
    }

    return await prisma.membership.delete({
        where: {
            userId_tenantId: {
                userId: data.userId,
                tenantId: data.tenantId
            }
        }
    });
}