import bcrypt from "bcryptjs";
import { AppError } from "../common/App-error.ts";
import prisma from "../utils/prisma.ts";
import { createHash, randomBytes } from "node:crypto";
import type { LogInInput, SignUpInput } from "../schemas/user.schema.ts";
import {
  makeAccessToken,
  REFRESH_MAX_AGE_MS,
  type Payload,
  type ROLE,
} from "../lib/auth.ts";
import { addUser } from "./user.service.ts";

export async function signup(input: SignUpInput) {
  const passwordHash = await bcrypt.hash(input.password, 10);
  const { password: _password, ...inp } = input;
  const user = await addUser({ passwordHash, ...inp });
  return user;
}

const DUMMY_HASH = await bcrypt.hash("some-random-string", 10);
export async function logIn(input: LogInInput) {
  const user = await prisma.user.findUnique({ where: { email: input.email } });
  const hashToCheck = user ? user.passwordHash : DUMMY_HASH;
  const passwordOk = await bcrypt.compare(input.password, hashToCheck);

  if (!user || !passwordOk) {
    throw AppError.unauthorized("Invalid email or password");
  }

  const payload: Payload = { sub: user.id, role: user.role as ROLE };

  const rawRefresh = randomBytes(32).toString("hex");
  const tokenHash = createHash("sha256").update(rawRefresh).digest("hex");
  await prisma.refreshToken.create({
    data: {
      userId: user.id,
      tokenHash,
      expiresAt: new Date(Date.now() + REFRESH_MAX_AGE_MS),
    },
  });
  const accessToken = makeAccessToken(payload);
  return { rawRefresh, accessToken };
}

export async function logout(token: string) {
  try {
    const tokenHash = createHash("sha256").update(token).digest("hex");
    await prisma.refreshToken.deleteMany({ where: { tokenHash } });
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
