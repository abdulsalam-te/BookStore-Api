import type { NextFunction, Request, Response } from "express";
import { AppError } from "../common/App-error.ts";
import { login, logout, signup } from "../services/auth.service.ts";
import prisma from "../utils/prisma.ts";

export async function signupUser(req: Request, res: Response, next: NextFunction) {
    const { email, password, name } = req.body;
    if(!email || email.length < 3 || email.trim() === ""){
        return next(AppError.badRequest("Email is required"));
    };
    if(!password || password.length < 3 || password.trim() === ""){
        return next(AppError.badRequest("Password is required"));
    };
    const user = await signup({ email, password, name });
    return res.status(201).json(user);
};

export async function loginUser(req: Request, res: Response, next: NextFunction) {
    const { email, password } = req.body;
    if(!email || email.length < 3 || email.trim() === ""){
        return next(AppError.badRequest("Email is required"));
    };
    if(!password || password.length < 3 || password.trim() === ""){
        return next(AppError.badRequest("Password is required"));
    };
    const token = await login({ email, password });

    return res.status(200).cookie("sid", token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax" }).json({mess:"Hello"});
};

export async function logoutUser(req: Request, res: Response, next: NextFunction) {
    const token = req.cookies?.sid;
    if(!token) return next(AppError.unauthorized("Not signed in"));
    const { message } = await logout(token);
    return res.status(200).clearCookie("sid").json({ message });
};

export async function getUser(req: Request, res: Response, next: NextFunction) {
    const user = (req as any).user;
    if(!user) return next(AppError.unauthorized("Not signed in"));
    return res.status(200).json(user);
};

export async function books (req: Request, res: Response){
    const books = await prisma.book.count();
    return res.status(200).json(books);
}