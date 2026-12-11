import winston from "winston";
import { env } from "../config/env.ts";

export const logger = winston.createLogger({
    level: env.NODE_ENV === "production" ? "info" : "debug",
    format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.errors({ stack:true }),
        winston.format.json(),
        winston.format.printf(({ timestamp, level, message}) => {
            return `${timestamp} [${level.toLocaleUpperCase()} ${message}]`
        })
    ),
    transports: [
        new winston.transports.Console(),
        new winston.transports.File({ filename: "logs/error.log", level: "error"}),
        new winston.transports.File({ filename: "logs/combined.log" })
    ]
})