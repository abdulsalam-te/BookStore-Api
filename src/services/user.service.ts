import { AppError } from "../common/App-error.ts";
import prisma from "../utils/prisma.ts";

interface USER {
    name: string;
    passwordHash: string;
    email: string;
}
export async function addUser(input: USER){
    const existing = await prisma.user.findUnique({where: {email: input.email}});
    if(existing) throw AppError.conflict("User already exists");

    const user = await prisma.user.create({
        data: {
            name: input.name,
            email: input.email,
            passwordHash: input.passwordHash
        },
        select: {
            id: true,
            name: true,
            email: true
        }
    })
    return user;
}

export async function findUser(id: string){
    const user = await prisma.user.findUnique({ 
        where: { id}, 
        select : {id: true, name: true, email: true}});
    if(!user) throw AppError.unauthorized("Not allowed");
    return user;
}

