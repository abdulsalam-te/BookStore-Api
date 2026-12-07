import type { CookieOptions } from "express";
import { env } from "../config/env.ts";
import jwt, { type JwtPayload } from "jsonwebtoken";
import { AppError } from "../common/App-error.ts";
import { createHash, randomBytes } from "node:crypto";
import prisma from "../utils/prisma.ts";

export const REFRESH_COOKIE = "refresh";
export const REFRESH_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;
export const ACCESS_EXPIRES_IN_SECONDS = 15 * 60;


export const cookiesOption : CookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  maxAge: REFRESH_MAX_AGE_MS,
  path: "/"
}; 

export const clearCookieOptions: CookieOptions = {
  ...cookiesOption,
  maxAge: 0,
};

 export type ROLE = "ADMIN" | "USER";

export type Payload = {
  sub: string;
  role: ROLE
};

export type StoredToken = {
  id:string;
  userId: string;

}


export function makeAccessToken(payload: Payload){
  const token = jwt.sign(payload, env.ACCESS_CODE, { algorithm: "HS256",expiresIn: "15m"});
  return token;
}

export function verifyAccessToken(token: string){
  try {
    const payload: Payload = jwt.verify(token, env.ACCESS_CODE) as JwtPayload & Payload;
    return payload;
  } catch (error) {
    
    if(error instanceof jwt.JsonWebTokenError){
      if (error.name === "TokenExpiredError") {
        throw AppError.unauthorized("Access token expired");
      }
      throw AppError.unauthorized("Invalid access token");
    }
    throw AppError.unauthorized("Authentication failed");
  }
}


export async function rotateRefresh(stored:StoredToken) {
  const raw = randomBytes(32).toString("hex");
  await prisma.$transaction(async (tx) => {
    const deleted = await tx.refreshToken.deleteMany({
      where: { id: stored.id }
  })
  if(deleted.count !== 1) throw AppError.unauthorized("Invalid refresh token");

  const refreshTokenHash = createHash("sha256").update(raw).digest("hex");
  await tx.refreshToken.create({
    data: {
      tokenHash: refreshTokenHash,
      expiresAt: new Date(Date.now() + REFRESH_MAX_AGE_MS),
      userId: stored.userId
  }})
})
return raw;
}


export async function refreshToken(token:string){
  const theirHash = createHash("sha256").update(token).digest("hex");
  const stored = await prisma.refreshToken.findUnique({where: {tokenHash: theirHash}});
  if(!stored || stored.expiresAt < new Date()) throw AppError.unauthorized("Invalid refresh token");
 

  const user = await prisma.user.findUnique({where: {id: stored.userId}});
  if(!user) throw AppError.unauthorized("Invalid refresh token");

  const payload = {sub: user.id, role: user.role as ROLE};

  const newRefreshToken = await rotateRefresh(stored);
  const accessToken = makeAccessToken(payload);

  return {accessToken, newRefreshToken};
}