import type { NextFunction, Request, Response } from "express";
import { logger } from "../utils/logger.ts";

export function requestLogger(req: Request, res: Response, next: NextFunction ){
    const start = Date.now();

    res.on('finish', () => {
        const ms = Date.now() - start;
        logger.info(`${req.method} ${req.url} ${res.statusCode} ${ms}ms`)
    });
    next();
}