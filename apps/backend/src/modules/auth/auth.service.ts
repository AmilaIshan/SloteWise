import { hashPassword, comparePassword } from '../../utils/passwords.js';
import prisma from '../../libs/prisma.js';
import { AppError } from '../../utils/app-error.js';
import { generateToken } from '../../utils/jwt.js';

type UserRegister = {
    fullName: string,
    email: string,
    password: string
}

type LoginUser = {
    email: string,
    password: string
}

export async function registerUser(
    data: UserRegister
) {
    const { fullName, email, password } = data;

    const existingUser = await prisma.user.findUnique({
        where: {
            email: email
        }
    });

    if (existingUser) {
        throw new AppError("User already exists.", 409)
    }

    const hashedPassword = await hashPassword(password)

    const user = await prisma.user.create({
        data: {
            fullName,
            email,
            passwordHash: hashedPassword
        },
        select: {
            id: true,
            fullName: true,
            email: true
        }
    });

    return user;
}

export async function loginUser(data: LoginUser) {
    const { email, password } = data;

    const user = await prisma.user.findUnique({
        where: {
            email: email
        }
    })

    if (!user) {
        throw new AppError("Invalid email or password", 401)
    }

    const validPassword = await comparePassword(password, user.passwordHash)

    if (!validPassword) {
        throw new AppError("Invalid email or password", 401)
    }

    const token = generateToken(user.id)

    return {
        user: {
            id: user.id,
            fulName: user.fullName,
            email: user.email,
        },
        token
    };
}