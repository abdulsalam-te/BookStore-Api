import { Router } from "express";
import { loginUser, logoutUser, refreshAuth, signupUser } from "../controllers/auth.controller.ts";
import { validate } from "../middleware/validate.middleware.ts";
import { LoginSchema, SignUpSchema } from "../validations/user.validation.ts";

const auth = Router();

auth.post("/signup",validate(SignUpSchema), signupUser);
auth.post("/login",validate(LoginSchema), loginUser);
auth.post("/refresh", refreshAuth)
auth.post("/logout", logoutUser);

export default auth;