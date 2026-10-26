import type { NextFunction, Request, Response } from "express";
import { AppError } from "../common/App-error.ts";
import { createHash } from "crypto";
import prisma from "../utils/prisma.ts";
import { findById } from "../services/books.service.ts";

export async function requireAuth(req: Request, res: Response, next: NextFunction) {
    const token = req.cookies?.sid;
    if(!token) return next(AppError.unauthorized("Not signed in"));

    const tokenHash = createHash('sha256').update(token).digest('hex');
    const session = await prisma.session.findFirst({ where: { tokenHash, expiresAt: { gt: new Date() }}, include: { user: true }});

    if(!session) return next(AppError.unauthorized("Session invalid or expired"));
    const { id, name, email, role } = session.user
    const user = { id, name, email, role };
    (req as any).user = user;
    next()
};

export const requireRole = (role: string) => [
    requireAuth,
    (req: Request, res: Response, next: NextFunction) => {
        if((req as any).user.role !== role) return next(AppError.forbidden("You are not authorized to access this resource"));
        next();
    }
];

export const checkOwnership = [
    requireAuth, async(req: Request, res: Response, next: NextFunction) => {
        const id = Number(req.query.id);
        const book = await findById(id);
        console.log("Heleo")
        if(!book) return next(AppError.notFound("Book not found"));
        if(book.ownerId !== (req as any).user.id) return next(AppError.forbidden("You are not authorized to access this resource"));
        next();
        
    }
]