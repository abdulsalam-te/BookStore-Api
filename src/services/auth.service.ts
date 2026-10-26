import bcrypt from "bcryptjs";
import { AppError } from "../common/App-error.ts";
import prisma from "../utils/prisma.ts";
import { createHash, randomBytes } from "node:crypto";

export async function signup({ email, password, name}:{email:string, password:string, name:string}) {
    const existing = await prisma.user.findUnique({ where: { email }});
    if(existing) {
        throw  AppError.conflict("User already exists");
    };
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
        data: {
            email,
            passwordHash,
            name
        },
        select: {
            id: true,
            email: true,
            name: true
        }
    })
    return user;
};

export async function login({ email, password}:{email:string, password:string}) {
    const user = await prisma.user.findUnique({ where: { email }});
    // if(!user) {
    //     throw  AppError.forbidden("Invalid email or password");
    // };
    const valid =user && (await bcrypt.compare(password, user.passwordHash));
    if(!valid) {
        throw  AppError.forbidden("Invalid email or password");
    };
    // const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, { expiresIn: "1h" });
    const token = randomBytes(32).toString("hex");
    const tokenHash = createHash('sha256').update(token).digest("hex");
    await prisma.session.create({
        data: {
            userId: user.id,
            tokenHash,
            expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7)
        }
    });
    return token;
};

export async function logout(token: string) {
    const tokenHash = createHash('sha256').update(token).digest("hex");
    await prisma.session.deleteMany({ where: { tokenHash }});
    return { message: "Logged out successfully" };
};


export async function getUser(token: string) {
    const tokenHash = createHash('sha256').update(token).digest("hex");
    const session = await prisma.session.findUnique({
        where: { tokenHash },
        include: { user: true }
    });
    if(!session) {
        throw  AppError.forbidden("Invalid token");
    };
    return session.user;
};