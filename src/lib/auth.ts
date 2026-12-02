import type { CookieOptions } from "express";
import { env } from "../config/env.ts";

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

export type AdminPayload = {
  type: "admin",
  role: "ADMIN"
};

export type UserPayload = {
  type: "user",
  role: "USER"
};

export type TokenPayload = AdminPayload | UserPayload;

export function makeAccessToken(payload: TokenPayload, subject: string){
  const token = jwt.sign(payload, env.ACCESS_CODE, {subject, expiresIn: "15m"});
  return token;
}

export function verifyAccessToken(token: string){
  try {
    const payload: TokenPayload = jwt.verify(token, env.ACCESS_CODE) as JwtPayload & TokenPayload;
  } catch (error) {
    
  }
}