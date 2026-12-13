import "dotenv/config"
import { PrismaPg } from "@prisma/adapter-pg"
import { PrismaClient } from "../src/generated/prisma/client";
import bcrypt from "bcryptjs";

const adapter = new PrismaPg({
    connectionString: process.env.DATABASE_URL!,
});

export const prisma = new PrismaClient({ adapter })

async function main() {
    console.log('Start Database seeding...')

    const tenant = await prisma.tenant.upsert({
        where: { slug: "demo-clinic" },
        update: {},
        create: {
            name: "Demo Clinic",
            slug: "demo-clinic",
            timezone: "Asia/Colombo",
        },
    });

    const passwordHash = await bcrypt.hash("Password123!", 12);

    const owner = await prisma.user.upsert({
        where: { email: "owner@demo.com" },
        update: {},
        create: {
            email: "owner@demo.com",
            passwordHash,
            fullName: "Demo Owner",
        },
    });

    await prisma.membership.upsert({
        where: {
            userId_tenantId: {
                userId: owner.id,
                tenantId: tenant.id,
            },
        },
        update: {},
        create: {
            userId: owner.id,
            tenantId: tenant.id,
            role: "OWNER",
        },
    });


    let resource = await prisma.resource.findFirst({
        where: {
            tenantId: tenant.id,
            name: "Consultation Room 1",
        },
    });

    if (!resource) {
        resource = await prisma.resource.create({
            data: {
                name: "Consultation Room 1",
                kind: "ROOM",
                tenantId: tenant.id,
            },
        });
    }


    let service = await prisma.service.findFirst({
        where: {
            tenantId: tenant.id,
            name: "General Consultation",
        },
    });

    if (!service) {
        service = await prisma.service.create({
            data: {
                name: "General Consultation",
                durationMin: 30,
                slotStepMin: 30,
                bufferMin: 5,
                priceCents: 5000,
                tenantId: tenant.id,
            },
        });
    }


    await prisma.serviceResource.createMany({
        data: [
            {
                serviceId: service.id,
                resourceId: resource.id,
                tenantId: tenant.id,
            },
        ],
        skipDuplicates: true,
    });


    await prisma.workingHours.deleteMany({
        where: { resourceId: resource.id },
    });

    await prisma.workingHours.createMany({
        data: [1, 2, 3, 4, 5].map((weekday) => ({
            weekday,
            startTime: new Date("1970-01-01T09:00:00.000Z"),
            endTime: new Date("1970-01-01T17:00:00.000Z"),
            resourceId: resource.id,
        })),
    });

    console.log("Database seeding completed!");
}

main()
    .catch((error) => {
        console.error("Seeding failed:", error);
        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
    });