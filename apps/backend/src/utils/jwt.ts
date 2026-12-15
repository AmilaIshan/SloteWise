import jwt from 'jsonwebtoken';
import "dotenv/config"

const ACCESS_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRE = process.env.JWT_EXPIRES_IN;

type AccessTokenPayload = {
    userId: string
}

if (!ACCESS_SECRET) {
    throw new Error("JWT Secret are missing")
}

export function generateToken(userId: string) {
    return jwt.sign({ userId }, ACCESS_SECRET!, { expiresIn: `15m` })
}

export function verifyToken(token: string): AccessTokenPayload {

    const decoded = jwt.verify(token, ACCESS_SECRET!)

    if (typeof decoded === "string" || !("userId" in decoded)) {
        throw new Error("Invalid token payload")
    }

    return {
        userId: decoded.userId as string
    }
}