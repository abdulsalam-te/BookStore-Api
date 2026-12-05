import type { NextFunction, Request, RequestHandler, Response } from "express";
import type { ZodSchema } from "zod";
import { AppError } from "../common/App-error.ts";

export const validate =
  (
    schema: ZodSchema,
    source: "body" | "params" | "query" = "body",
  ): RequestHandler =>
  (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      const first = result.error.issues[0];
      return next(AppError.badRequest(first.message, String(first.path.join("."))));
    }
    req[source] = result.data;
    next();
  };
