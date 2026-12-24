import * as z from 'zod';


export const serviceSchema = z.object({
    name: z.string().min(2, "Name is to short").trim(),
    durationMin: z.int().positive(
        "Duration must be greater than 0"
    ),
    slotStepMin: z.int().positive(
        "Slot step must be greater than 0"
    ),
    bufferMin: z.int().min(0),
    priceCents: z.int().min(0)
});



export const updateServiceSchema = serviceSchema
    .extend({
        isActive: z.boolean()
    }).partial()
    .refine(
        data => Object.keys(data).length > 0,
        "At least one field must be provided"
    );

