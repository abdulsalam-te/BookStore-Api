import { Router } from "express";
import book from "./book.route.ts";
import { requireRole } from "../middleware/auth.ts";

const router = Router();

router.get("/stats", requireRole("ADMIN"), book);


export default router;