import { Router } from "express";
import {
  loginUser,
  logoutUser,
  refreshAuth,
  signupUser,
} from "../controllers/auth.controller.ts";
import { validate } from "../middleware/validate.middleware.ts";
import { LoginSchema, SignUpSchema } from "../schemas/user.schema.ts";
import { signinLimiter } from "../config/rate-limit.ts";

const auth = Router();

auth.post("/signup", validate(SignUpSchema), signinLimiter, signupUser);
auth.post("/signin", validate(LoginSchema), loginUser);
auth.post("/refresh", refreshAuth);
auth.post("/logout", logoutUser);

export default auth;
