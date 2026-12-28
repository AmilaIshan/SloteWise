import * as z from 'zod';

export const serviceResourceSchema = z.object({
    serviceId: z.string().uuid(),
    resourceId: z.string().uuid()
});