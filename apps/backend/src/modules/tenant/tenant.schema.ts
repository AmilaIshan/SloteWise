import * as z from 'zod';
import { MembershipRole } from '../../generated/prisma/enums.js';

export const tenantSchema = z.object({
    name: z.string().min(2).max(100).trim()
});

export const updateTenantSchema = z.object({
    name: z.string().min(2).max(100).optional(),
    timezone: z.string()
        .optional()
        .refine((timezone) => {
            if (!timezone) return true;

            try {
                Intl.DateTimeFormat(undefined, { timeZone: timezone });
                return true;
            } catch (error) {
                return false;
            }
        }, "Invalid timezone")
}).superRefine((data, ctx) => {
    if (!data.name && !data.timezone) {
        ctx.addIssue({
            code: 'custom',
            message: "At least one field must be provided."
        })
    }
});

export const addMember = z.object({
    email: z.string().email("Invalid email address"),
    tenantId: z.string().uuid("Invalid uuid"),
    role: z.enum(MembershipRole)
})

export const updateMember = z.object({
    userId: z.string(),
    tenantId: z.string(),
    role: z.enum(MembershipRole)
})

export const removeMember = z.object({
    userId: z.string(),
    tenantId: z.string(),
})