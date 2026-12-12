import type { NextFunction, Request, Response } from "express";
import { AppError } from "../common/App-error.ts";
import { logIn, logout, signup } from "../services/auth.service.ts";
import prisma from "../utils/prisma.ts";
import { LoginSchema, SignUpSchema } from "../schemas/user.schema.ts";
import {
  ACCESS_EXPIRES_IN_SECONDS,
  clearCookieOptions,
  cookiesOption,
  REFRESH_COOKIE,
  refreshToken,
} from "../lib/auth.ts";
import { findUser } from "../services/user.service.ts";

export async function signupUser(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const user = await signup(req.body);
    return res.status(201).json({
      success: true,
      message: "Account created",
      data: user,
    });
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
    const { rawRefresh, accessToken } = await logIn(req.body);
    return res
      .status(200)
      .cookie(REFRESH_COOKIE, rawRefresh, cookiesOption)
      .json({
        success: true,
        message: "Signed in",
        data: { accessToken, expiresIn: ACCESS_EXPIRES_IN_SECONDS },
      });
  } catch (error) {
    next(error);
  }
}

export async function refreshAuth(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const token = req.cookies?.[REFRESH_COOKIE];
  if (!token) return next(AppError.unauthorized("Not signed in"));

  try {
    const { accessToken, newRefreshToken } = await refreshToken(token);
    return res
      .status(200)
      .cookie(REFRESH_COOKIE, newRefreshToken, cookiesOption)
      .json({
        success: true,
        message: "Token refreshed",
        data: { accessToken, expiresIn: ACCESS_EXPIRES_IN_SECONDS },
      });
  } catch (error) {
    if (error instanceof AppError && error.statusCode === 401) {
      res.clearCookie(REFRESH_COOKIE, clearCookieOptions);
    }
    next(error);
  }
}

export async function logoutUser(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const token = req.cookies?.[REFRESH_COOKIE];
  if (!token) return next(AppError.unauthorized("Already logout"));
  const { message } = await logout(token);
    return res
      .status(200)
      .clearCookie(REFRESH_COOKIE, clearCookieOptions)
      .json({ success: true, message, data: null });
}

export async function getUser(req: Request, res: Response, next: NextFunction) {
  const userId = (req as any).user.sub;
  if (!userId) return next(AppError.unauthorized("Not signed in"));
  const user = await findUser(userId);
  return res.status(200).json({
    success: true,
    message: "User retrieved",
    data: user,
  });
}

export async function booksCount(req: Request, res: Response) {
  const books = await prisma.book.count();
  return res.status(200).json(books);
}
