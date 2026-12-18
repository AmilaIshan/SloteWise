import { User, Membership } from "../generated/prisma/client.js";

declare global {
    namespace Express {
        interface Request {
            user?: Omit<User, "passwordHash">,
            member?: Membership
        }
    }
}

export { };