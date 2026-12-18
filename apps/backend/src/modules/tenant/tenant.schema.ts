import * as z from 'zod';

export const tenantSchema = z.object({
    name: z.string().min(2).max(100).trim()
});