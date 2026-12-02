import type { NextFunction, Request, Response } from "express";
import { AppError } from "../common/App-error.ts";
import { logIn, logout, signup } from "../services/auth.service.ts";
import prisma from "../utils/prisma.ts";
import {
  CreateLoginSchema,
  SignUpSchema,
} from "../validations/user.validation.ts";

export async function signupUser(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const input = SignUpSchema.safeParse(req.body);
    if (!input.success)
      return res.status(400).json({
        code: "error",
        message: "Invalid Signup data",
        errors: input.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      });
    const user = await signup(input.data);
    return res.status(201).json(user);
  } catch (error) {
    next(error);
  }
}

export async function loginUser(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const input = CreateLoginSchema.safeParse(req.body);
    if (!input.success)
      return res.status(400).json({
        code: "error",
        message: "Invalid logIn data",
        errors: input.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      });
    const token = await logIn(input.data);
    return res
      .status(200)
      .cookie("sid", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
      })
      .json({ mess: "Hello" });
  } catch (error) {}
}

export async function logoutUser(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const token = req.cookies?.sid;
  if (!token) return next(AppError.unauthorized("Not signed in"));
  const { message } = await logout(token);
  return res.status(200).clearCookie("sid").json({ message });
}

export async function getUser(req: Request, res: Response, next: NextFunction) {
  const user = (req as any).user;
  if (!user) return next(AppError.unauthorized("Not signed in"));
  return res.status(200).json(user);
}

export async function books(req: Request, res: Response) {
  const books = await prisma.book.count();
  return res.status(200).json(books);
}
