import type { NextFunction, Request, Response } from "express";
import type { ErrorRequestHandler } from "express";
import { AppError } from "../common/App-error.ts";
import { Prisma } from "../../generated/prisma/client.ts";

export const errorHandler: ErrorRequestHandler = (
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  console.error(err);
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      error: {
        code: err.code,
        message: err.message,
        field: err.field,
      },
    });
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2002")
      throw AppError.conflict("Resourse alraedy exists");
    if (err.code === "P2025") throw AppError.notFound("Resoure not found");
    if (err.code === "P2003") throw AppError.badRequest("Invalid input data");
  }
  res.status(500).json({
    message: "Internal Server Error",
    error: {
      code: "INTERNAL_ERROR",
      message: "Something went wrong",
    },
  });
};
