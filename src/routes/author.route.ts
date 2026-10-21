import { Router } from "express";
import { createAuthor, getAuthors } from "../controllers/authors.controller.ts";

const author = Router();

author.post("/add", createAuthor)
author.get("/all", getAuthors);
author.get("/:id", (req, res) => {
  res.send("AuthorAll");
});

export default author;