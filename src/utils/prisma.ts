import 'dotenv/config';
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../../generated/prisma/client.ts";



const connectionString = `${process.env.DATABASE_URL}`
const adapter = new PrismaPg(connectionString);

const prisma = new PrismaClient({ adapter });

export default prisma;

export async function connect() {
    await prisma.$connect();
    console.log("Connected to database");
};

export async function disconnect() {
    await prisma.$disconnect();
    console.log("Disconnected from database");
};