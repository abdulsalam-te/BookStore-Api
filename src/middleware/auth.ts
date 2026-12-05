import type { NextFunction, Request, Response } from "express";
import { AppError } from "../common/App-error.ts";
import { findBookById } from "../services/books.service.ts";
import { verifyAccessToken } from "../lib/auth.ts";

export async function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const auth = req.headers.authorization;
  console.log(auth)
  if (!auth || !auth?.startsWith("Bearer "))
    return next(AppError.unauthorized("Not signed in"));

  const token = auth.slice("Bearer ".length);
  console.log(token)
  try {
    (req as any).user = verifyAccessToken(token);
    console.log((req as any).user)
    next();
  } catch (error) {
    next(error);
  }
}

export const requireRole = (role: string) => [
  requireAuth,
  (req: Request, res: Response, next: NextFunction) => {
    if ((req as any).user.role !== role)
      return next(
        AppError.forbidden("You are not authorized to access this resource"),
      );
    next();
  },
];

export async function checkOwnership(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const id = req.params.id as string;
  const book = await findBookById(id);
  const user = (req as any).user;
  const isOwner = book.ownerId === user.sub;
  const isAdmin = user.role === "ADMIN";
  if (!isOwner && !isAdmin)
    return next(
      AppError.forbidden("You are not authorized to access this resource"),
    );
  next();
}
