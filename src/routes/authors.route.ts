import { Router } from "express";
import {
  createAuthor,
  DeleteAuthor,
  getAuthor,
  getAuthors,
  UpdateAuthor,
} from "../controllers/authors.controller.ts";
import { requireAuth, requireRole } from "../middleware/auth.ts";
import { validate } from "../middleware/validate.middleware.ts";
import {
  createAuthorBody,
  updateAuthorBody,
} from "../schemas/author.schema.ts";
import { idParams } from "../schemas/common.schema.ts";


const author = Router();

author.get("/all", getAuthors);
author.get("/:id", getAuthor);
author.use(requireAuth);
author.post("/add", validate(createAuthorBody), createAuthor);
author.patch("/update/:id", validate(updateAuthorBody),UpdateAuthor);
author.delete("/delete/:id",validate(idParams,"params"),requireRole("ADMIN"), DeleteAuthor);

export default author;
