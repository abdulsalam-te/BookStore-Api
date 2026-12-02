import bcrypt from "bcryptjs";
import { AppError } from "../common/App-error.ts";
import prisma from "../utils/prisma.ts";
import { createHash, randomBytes } from "node:crypto";
import type {
  LogInInput,
  SignUpInput,
} from "../validations/user.validation.ts";

export async function signup(input: SignUpInput) {
  const existing = await prisma.user.findUnique({
    where: { email: input.email },
  });
  if (existing) {
    throw AppError.conflict("User already exists");
  }
  const passwordHash = await bcrypt.hash(input.password, 10);
  const user = await prisma.user.create({
    data: {
      name: input.name,
      email: input.email,
      passwordHash,
    },
    select: {
      id: true,
      email: true,
      name: true,
    },
  });
  return user;
}

export async function logIn(input: LogInInput) {
  const user = await prisma.user.findUnique({ where: { email: input.email } });

  const valid =
    user && (await bcrypt.compare(input.password, user.passwordHash));
  if (!valid) {
    throw AppError.unauthorized("Invalid email or password");
  }

  const token = randomBytes(32).toString("hex");
  const tokenHash = createHash("sha256").update(token).digest("hex");
  await prisma.session.create({
    data: {
      userId: user.id,
      tokenHash,
      expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7),
    },
  });
  return token;
}

export async function logout(token: string) {
  try {
    const tokenHash = createHash("sha256").update(token).digest("hex");
    await prisma.session.deleteMany({ where: { tokenHash } });
    return { message: "Logged out successfully" };
  } catch (error) {
    throw error;
  }
}

export async function getUser(token: string) {
  const tokenHash = createHash("sha256").update(token).digest("hex");
  const session = await prisma.session.findUnique({
    where: { tokenHash },
    include: { user: true },
  });
  if (!session) {
    throw AppError.forbidden("Invalid token");
  }
  return session.user;
}
