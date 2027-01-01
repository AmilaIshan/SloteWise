import prisma from "../../libs/prisma.js";
import { AppError } from "../../utils/app-error.js";
import { combineDateAndTime, getDayRange } from "../../utils/date.utils.js";

export function generateCandidateSlots(
    startTime: Date,
    endTime: Date,
    durationMin: number,
    slotStepMin: number,
    bufferMin: number
) {

    if (durationMin <= 0 || slotStepMin <= 0 || bufferMin < 0) {
        throw new AppError("Cannot have negative or zero values", 400)
    }

    if (
        !Number.isFinite(startTime.getTime()) ||
        !Number.isFinite(endTime.getTime()) ||
        endTime <= startTime
    ) {
        throw new AppError("Invalid working hours", 400);
    }

    const start = startTime.getTime();
    const end = endTime.getTime();

    const durationInMs = durationMin * 60 * 1000;
    const slotStepInMs = slotStepMin * 60 * 1000;
    const bufferInMs = bufferMin * 60 * 1000;

    let current = start

    let slots = []

    while (current + durationInMs + bufferInMs <= end) {
        const slotStart = new Date(current)
        const slotEnd = new Date(current + durationInMs)

        slots.push({
            start: slotStart,
            end: slotEnd,
            occupiedUntil: new Date(current + durationInMs + bufferInMs)
        });

        current += slotStepInMs;
    }

    return slots;
}

type CandidateSlot = {
    start: Date;
    end: Date;
    occupiedUntil: Date;
};

type ExistingBooking = {
    startsAt: Date;
    occupiedUntil: Date;
};

type TimeOffPeriod = {
    startsAt: Date;
    endsAt: Date;
};


export function filterAvailableSlots(
    candidateSlots: CandidateSlot[],
    existingBookings: ExistingBooking[],
    timeOff: TimeOffPeriod[]
) {


    const availableSlots = candidateSlots.filter(candidate => {
        const overlappingBookings = existingBookings.some(
            booking => (
                candidate.start < booking.occupiedUntil &&
                candidate.occupiedUntil > booking.startsAt
            )
        )

        const overlappingTimeOff = timeOff.some(
            timeOff => (
                candidate.start < timeOff.endsAt &&
                candidate.occupiedUntil > timeOff.startsAt
            )
        )

        return !overlappingBookings && !overlappingTimeOff
    })


    return availableSlots;

}

function getWeekday(date: string): number {
    const [year, month, day] = date.split("-").map(Number);

    return new Date(Date.UTC(year, month - 1, day)).getUTCDay();
}

export async function getAvailability(
    tenantId: string,
    resourceId: string,
    serviceId: string,
    requestedDate: string
) {

    const service = await prisma.service.findUnique({
        where: {
            tenantId_id: {
                tenantId,
                id: serviceId
            },
            isActive: true
        }
    })

    if (!service) {
        throw new AppError("Service does not exists", 404)
    }

    const resource = await prisma.resource.findUnique({
        where: {
            tenantId_id: {
                tenantId,
                id: resourceId
            },
            isActive: true
        }
    })

    if (!resource) {
        throw new AppError("Resource does not exists", 404)
    }

    const ServiceResource = await prisma.serviceResource.findUnique({
        where: {
            tenantId_serviceId_resourceId: {
                tenantId,
                serviceId,
                resourceId
            }
        }
    });

    if (!ServiceResource) {
        throw new AppError("Unauthorized @request", 403)
    }

    const tenant = await prisma.tenant.findUnique({
        where: {
            id: tenantId
        }, select: {
            timezone: true
        }
    });

    if (!tenant) {
        throw new AppError("Tenant Not found", 404)
    }

    const weekday = getWeekday(requestedDate)

    const workingHours = await prisma.workingHours.findMany({
        where: {
            resourceId,
            weekday
        }
    });

    const { dayStart, dayEnd } = getDayRange(
        requestedDate,
        tenant.timezone
    )

    const timeOff = await prisma.timeOff.findMany({
        where: {
            resourceId,
            startsAt: { lt: dayEnd },
            endsAt: { gt: dayStart }
        }
    });


    const maxBuffer = await prisma.booking.aggregate({
        where: {
            tenantId,
            resourceId
        },
        _max: {
            bufferMin: true
        }
    });

    const maxBufferMin = maxBuffer._max.bufferMin ?? 0;

    const bookingSearchStart = new Date(
        dayStart.getTime() - maxBufferMin * 60 * 1000
    );


    const bookings = await prisma.booking.findMany({
        where: {
            tenantId: tenantId,
            resourceId: resourceId,
            startsAt: { lt: dayEnd },
            endsAt: { gt: bookingSearchStart },
            OR: [
                { status: "CONFIRMED" },
                {
                    status: "PENDING",
                    expiresAt: { gt: new Date() }
                }
            ],

        }

    });

    const existingBooking: ExistingBooking[] = bookings.map(booking => ({
        startsAt: booking.startsAt,
        occupiedUntil: new Date(
            booking.endsAt.getTime() + booking.bufferMin * 60 * 1000
        )
    }))



    const candidateSlot = workingHours.flatMap(hour => {
        const start = combineDateAndTime(
            requestedDate,
            hour.startTime,
            tenant.timezone
        )

        const end = combineDateAndTime(
            requestedDate,
            hour.endTime,
            tenant.timezone
        )

        return generateCandidateSlots(
            start,
            end,
            service.durationMin,
            service.slotStepMin,
            service.bufferMin
        )
    })


    const slotsAvailable = filterAvailableSlots(
        candidateSlot,
        existingBooking,
        timeOff
    )

    return slotsAvailable;

}