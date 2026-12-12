import { Router } from "express";
import bookRouter from "./books.route.ts";
import authorRouter from "./authors.route.ts";
import authRouter from "./auth.route.ts";
import adminRouter from "./admin.ts";
import { requireAuth } from "../middleware/auth.ts";
import { getUser } from "../controllers/auth.controller.ts";

const router = Router();

router.use("/books", bookRouter);
router.use("/authors", authorRouter);
router.use("/auth", authRouter);
router.get("/user", requireAuth, getUser);
router.use("/admin", adminRouter);

export default router