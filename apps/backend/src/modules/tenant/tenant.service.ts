import prisma from "../../libs/prisma.js";
import { AppError } from "../../utils/app-error.js";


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