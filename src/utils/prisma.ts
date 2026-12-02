import { env } from "../config/env.ts";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../../generated/prisma/client.ts";



const connectionString = `${env.DATABASE_URL}`
const adapter = new PrismaPg(connectionString);

const prisma = new PrismaClient({
    log: env.NODE_ENV === "development" ? ["query", "warn", "error"] : ["error"], adapter });

export default prisma;

export async function connect() {
    await prisma.$connect();
    console.log("Connected to database");
};

export async function disconnect() {
    await prisma.$disconnect();
    console.log("Disconnected from database");
};