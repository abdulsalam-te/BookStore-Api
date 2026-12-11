import rateLimit from "express-rate-limit";

export const signinLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: "Too many attempts - try again later"}
})

export const apiLimiter = rateLimit({
    windowMs: 60_000,
    limit: 300
})
