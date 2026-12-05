import { Router } from "express";
import {
  createBook,
  deleteBook,
  getBook,
  getBooks,
  updateBookctrl,
} from "../controllers/books.controller.ts";
import { checkOwnership, requireAuth } from "../middleware/auth.ts";
import { validate } from "../middleware/validate.middleware.ts";
import { CreateBookBody, getBookQuerySchema, UpdateBookBody } from "../validations/book.validation.ts";

const book = Router();
book.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to the book API",
  });
});
book.get("/all", getBooks);
book.get("/find", getBook);

book.use(requireAuth);
book.post("/new", validate(CreateBookBody), createBook);
book.patch("/:id", checkOwnership, validate(UpdateBookBody), updateBookctrl);
book.delete("/:id", checkOwnership, deleteBook);

export default book;
