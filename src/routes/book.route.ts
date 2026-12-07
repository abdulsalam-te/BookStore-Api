import { Router } from "express";
import {
  createBook,
  deleteBook,
  getBook,
  getBooks,
  updateBookctrl,
} from "../controllers/books.controller.ts";
import { checkOwnership, requireAuth, requireRole } from "../middleware/auth.ts";
import { validate } from "../middleware/validate.middleware.ts";
import { CreateBookBody, getBookQuery, getBooksQuerySchema, UpdateBookBody } from "../validations/book.validation.ts";

const book = Router();
book.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to the book API",
  });
});
book.get("/all",validate(getBooksQuerySchema, "query"), getBooks);
book.get("/find/:id", validate(getBookQuery, "params"), getBook);

book.use(requireAuth);
book.post("/new", validate(CreateBookBody), createBook);
book.patch("/:id", checkOwnership, validate(UpdateBookBody), updateBookctrl);
book.delete("/:id", requireRole("ADMIN"), deleteBook);

export default book;
