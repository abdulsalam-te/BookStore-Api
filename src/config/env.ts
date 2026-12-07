import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
    NODE_ENV: z.enum(["development", "staging", "production"]).default("development"),
    PORT: z.coerce.number().default(4000),
    DATABASE_URL: z.string().refine(
        (val) => val.startsWith("postgres://") || val.startsWith("postgresql://"),
        {message: "DATABASE_URL must be a valid postgres connection string"}
    ),
    CORS_ORIGIN: z.string().default("http://localhost:3000"),
    // AUTH_SECRET: z.string().min(32),
    ACCESS_CODE: z.string().min(32)
})

const parsed = envSchema.safeParse({
    PORT: process.env.PORT,
    DATABASE_URL: process.env.DATABASE_URL,
    ACCESS_CODE: process.env.ACCESS_CODE,
    CORS_ORIGIN: process.env.CORS_ORIGIN,
    NODE_ENV: process.env.NODE_ENV
    
})

if(!parsed.success) {
    console.error("Invalid environment variables", parsed.error.flatten().fieldErrors)
    process.exit(1)
}

export const env = parsed.data