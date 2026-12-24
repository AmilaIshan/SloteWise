import prisma from "../../libs/prisma.js";
import { AppError } from "../../utils/app-error.js";

type WorkingHours = {
    weekday: number
    startTime: string
    endTime: string
}

type OffTime = {
    startsAt: string,
    endsAt: string,
    reason?: string
}

type UpdateWorkingHours = Partial<WorkingHours>


function timeToMinutes(time: Date): number {
    return time.getUTCHours() * 60 + time.getUTCMinutes();
}

function hasOverlap(
    newStart: number,
    newEnd: number,
    existingStart: number,
    existingEnd: number
): boolean {
    return newStart < existingEnd && newEnd > existingStart;
}


function timeToDate(time: string): Date {
    const [hours, minutes] = time.split(":").map(Number)
    const date = new Date(0)
    date.setUTCHours(hours, minutes, 0, 0);

    return date;
}



// create working hours
export async function workingHours(
    tenantId: string,
    resourceId: string,
    data: WorkingHours
) {

    const existingHours = await prisma.workingHours.findMany({
        where: {
            resource: {
                is: {
                    tenantId,
                    id: resourceId
                }
            },
            weekday: data.weekday
        }
    });

    const overlapping = existingHours.some(existing =>
        hasOverlap(
            timeToMinutes(timeToDate(data.startTime)),
            timeToMinutes(timeToDate(data.endTime)),
            timeToMinutes(existing.startTime),
            timeToMinutes(existing.endTime)
        )
    );

    if (overlapping) {
        throw new AppError(
            "Working hours overlap with an existing schedule",
            409
        );
    }


    const workinghours = await prisma.workingHours.create({
        data: {
            weekday: data.weekday,
            startTime: timeToDate(data.startTime),
            endTime: timeToDate(data.endTime),
            resource: {
                connect: {
                    tenantId_id: {
                        tenantId,
                        id: resourceId
                    }
                }
            }
        }
    });

    return workinghours
}


// update working hours
export async function updateWorkingHours(
    tenantId: string,
    workingHoursId: string,
    data: UpdateWorkingHours
) {

    // 1. Find existing schedule and verify tenant ownership
    const existingRecord = await prisma.workingHours.findFirst({
        where: {
            id: workingHoursId,
            resource: {
                is: { tenantId }
            }
        }
    });

    if (!existingRecord) {
        throw new AppError("Working hours not found", 404);
    }

    // 2. Combine existing values with new values
    const finalWeekday = data.weekday ?? existingRecord.weekday;

    const finalStartTime = data.startTime !== undefined
        ? timeToDate(data.startTime)
        : existingRecord.startTime;

    const finalEndTime = data.endTime !== undefined
        ? timeToDate(data.endTime)
        : existingRecord.endTime;

    // 3. Validate final time range
    if (finalEndTime <= finalStartTime) {
        throw new AppError(
            "End time must be later than start time",
            400
        );
    }

    // 4. Find other schedules for the same resource and weekday
    const otherSchedules = await prisma.workingHours.findMany({
        where: {
            resourceId: existingRecord.resourceId,
            weekday: finalWeekday,
            id: {
                not: workingHoursId
            }
        }
    });

    // 5. Check for overlapping schedules
    const overlapping = otherSchedules.some(existing =>
        hasOverlap(
            timeToMinutes(finalStartTime),
            timeToMinutes(finalEndTime),
            timeToMinutes(existing.startTime),
            timeToMinutes(existing.endTime)
        )
    );

    if (overlapping) {
        throw new AppError(
            "Working hours overlap with an existing schedule",
            409
        );
    }

    // 6. Update schedule
    return prisma.workingHours.update({
        where: {
            id: workingHoursId,
            resource: {
                is: { tenantId }
            }
        },
        data: {
            weekday: finalWeekday,
            startTime: finalStartTime,
            endTime: finalEndTime
        }
    });
}

// get working hours
export async function getWorkingHours(
    tenantId: string,
    resourceId: string,
) {
    const workingHours = await prisma.workingHours.findMany({
        where: {
            resource: {
                is: {
                    tenantId,
                    id: resourceId
                }
            }
        }, orderBy: [
            { weekday: "asc" },
            { startTime: "asc" }
        ]
    });

    return workingHours;
}



// create timeoff
export async function timeOff(
    tenantId: string,
    resourceId: string,
    data: OffTime
) {

    const existingTimeOff = await prisma.timeOff.findMany({
        where: {
            resource: {
                is: {
                    tenantId,
                    id: resourceId
                }
            },
            startsAt: {
                lt: new Date(data.endsAt)
            },
            endsAt: {
                gt: new Date(data.startsAt)
            }
        }
    });

    if (existingTimeOff.length > 0) {
        throw new AppError(
            "Time off overlaps with an existing period",
            409
        );
    }

    const timeOff = await prisma.timeOff.create({
        data: {
            startsAt: new Date(data.startsAt),
            endsAt: new Date(data.endsAt),
            reason: data.reason,
            resource: {
                connect: {
                    tenantId_id: {
                        tenantId,
                        id: resourceId
                    }
                }
            }
        }
    });

    return timeOff;
}


// remove timeoff
export async function removeTimeOff(
    tenantId: string,
    timeOffId: string
) {
    const removedTimeOff = await prisma.timeOff.delete({
        where: {
            id: timeOffId,
            resource: {
                is: {
                    tenantId
                }
            }
        }
    })

    return removedTimeOff;
}