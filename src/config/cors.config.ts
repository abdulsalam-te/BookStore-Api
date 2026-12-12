import { env } from "./env.ts";

export const corsOption = {
    origin: [`${env.CORS_ORIGIN}`],
    credentials: true,
    methods: ["GET", "POST", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
}