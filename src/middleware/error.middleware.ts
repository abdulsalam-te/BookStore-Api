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
  console.error(err)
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

  //     if(err instanceof Prisma.PrismaClientKnownRequestError){
  //         if(err.code === "P2002"){
  //             return res.status(409).json({
  //                 message: "Conflict",
  //                 error: err.message
  //             })
  //         }
  //         if(err.code === "P2025"){
  //             return res.status(404).json({
  //                 message: "Not Found",
  //                 error: err.message
  //             })
  //         }

  //         return res.status(400).json({
  //             message: "Bad Request",
  //             error: err.message
  //         })
  //     }
  // console.log(err.message);
  res.status(500).json({
    message: "Internal Server Error",
    error: {
      code: "INTERNAL_ERROR",
      message: "Something went wrong",
    },
  });
};
