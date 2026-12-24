import * as z from 'zod';

const workingHoursBaseSchema = z.object({
    weekday: z.number().int().min(0).max(6),

    startTime: z.string().regex(
        /^([01]\d|2[0-3]):[0-5]\d$/,
        "Invalid start time. Use HH:mm"
    ),

    endTime: z.string().regex(
        /^([01]\d|2[0-3]):[0-5]\d$/,
        "Invalid end time. Use HH:mm"
    )
});


export const workingHoursSchema = workingHoursBaseSchema.refine(
    data => data.endTime > data.startTime, {
    message: "End Time must be later than start time",
    path: ["endTime"]
}
)

export const UpdateWorkingSchema = workingHoursBaseSchema.partial()
    .refine(
        data => Object.keys(data).length > 0,
        "At least one field must be provided"
    )
    .refine(
        data => {
            if (data.startTime && data.endTime) {
                return data.endTime > data.startTime;
            }
            return true;
        },
        {
            message: "End time must be later than start time",
            path: ["endTime"]
        }
    );




export const TimeOffSchema = z.object({
    startsAt: z.iso.datetime({ offset: true }),
    endsAt: z.iso.datetime({ offset: true }),
    reason: z.string().max(500).optional()
}).refine(
    data => new Date(data.endsAt) > new Date(data.startsAt),
    {
        message: "End date must be later than the start date",
        path: ["endsAt"]
    }
)
