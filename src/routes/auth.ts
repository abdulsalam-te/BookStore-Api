import { Router } from "express";
import { loginUser, logoutUser, signupUser } from "../controllers/auth.controller.ts";

const auth = Router();

auth.post("/signup", signupUser);
auth.post("/login", loginUser);
auth.post("/logout", logoutUser);

export default auth;