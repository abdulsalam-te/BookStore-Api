import { Router } from "express";
import { requireRole } from "../middleware/auth.ts";

const router = Router();

router.get("/stats", requireRole("ADMIN"), );


export default router;