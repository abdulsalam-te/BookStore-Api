import type { NextFunction, Request, Response } from "express";
import type { ErrorRequestHandler } from "express";
import { AppError } from "../common/App-error.ts";
import { Prisma } from "../../generated/prisma/client.ts";
import { logger } from "../utils/logger.ts";

export const errorHandler: ErrorRequestHandler = (
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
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
      return res.status(409).json({
        success: false,
        error: { code: "CONFLICT", message: "Resource already exists" },
      });
    if (err.code === "P2025")
      return res.status(404).json({
        success: false,
        error: { code: "NOT_FOUND", message: "Resource not found" },
      });
    if (err.code === "P2003")
      return res.status(400).json({
        success: false,
        error: { code: "VALIDATION_ERROR", message: "Invalid input data" },
      });
  }
  logger.error(err.message, {stack: err.stack, method: req.method, url: req.url})
  res.status(500).json({
    success: false,
    message: "Internal Server Error",
    error: {
      code: "INTERNAL_ERROR",
      message: "Something went wrong",
    },
  });
};
