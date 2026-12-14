import * as z from "zod";

export const userSchema = z.object({
    fullName: z.string().min(2),
    email: z.email(),
    password: z.string().min(8)
});

export const loginSchema = z.object({
    email: z.email(),
    password: z.string().min(8)
});

export const registerSchema = z.object({
    fullName: z.string().min(2),
    email: z.email(),
    password: z.string().min(8),
    confirmPassword: z.string().min(8)
}).refine(
    (data) => data.password === data.confirmPassword, {
    message: "Password does not match",
    path: ["confirmPassword"]
}
)