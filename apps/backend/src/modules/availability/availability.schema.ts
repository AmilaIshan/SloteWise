import * as z from 'zod';

export const availabilitySchema = z.object({
    requestedDate: z.string()
        .regex(/^\d{4}-\d{2}-\d{2}$/)
        .refine(date => {
            const [year, month, day] = date.split("-").map(Number);
            const parsedDate = new Date(Date.UTC(year, month - 1, day));

            return (
                parsedDate.getUTCFullYear() === year &&
                parsedDate.getUTCMonth() === month - 1 &&
                parsedDate.getUTCDate() === day
            );
        }, "Invalid calendar date")
});