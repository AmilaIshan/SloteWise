import * as z from 'zod';
import { ResourceKind } from '../../generated/prisma/enums.js';

export const resourceSchema = z.object({
    name: z.string().min(2, "name must be longer 2 characters").trim().max(100, "name cannot exceed 100 characters"),
    kind: z.enum(ResourceKind)
});

export const updateResourceSchema = resourceSchema
    .extend({}).partial()
    .refine(
        data => Object.keys(data).length > 0,
        "At least one field must be provided"
    )