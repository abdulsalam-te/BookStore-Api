import { Router } from "express";
import { requireRole } from "../middleware/auth.ts";
import { booksCount } from "../controllers/auth.controller.ts";

const router = Router();

router.get("/stats", requireRole("ADMIN"), booksCount);


export default router;