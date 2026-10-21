import "dotenv/config"
import { z } from "zod";

const envSchema = z.object({
    DATABASE_URL: z.string().refine(
        (val) => val.startsWith("postgres://") || val.startsWith("postgresql://"),
        {message: "DATABASE_URL must be a valid postgres connection string"}
    )
})

const parsedEnv = envSchema.safeParse({
    DATABASE_URL: process.env.DATABASE_URL
})

if(!parsedEnv.success) {
    console.error("Invalid environment variables", parsedEnv.error.flatten().fieldErrors)
    process.exit(1)
}

export const env = parsedEnv.data