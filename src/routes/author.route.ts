import { Router } from "express";
import { createAuthor, DeleteAuthor, getAuthor, getAuthors, UpdateAuthor } from "../controllers/authors.controller.ts";
import { requireAuth } from "../middleware/auth.ts";

const author = Router();

author.get("/all", getAuthors);
author.get("/:id", getAuthor);
author.use(requireAuth);
author.post("/add", createAuthor)
author.patch("/update/:id", UpdateAuthor);
author.delete("/delete/:id", DeleteAuthor);

export default author;