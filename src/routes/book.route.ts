import { Router } from "express";
import { createBook, deleteBook, getBook, getBooks, updateBook } from "../controllers/books.controller.ts";
import { checkOwnership, requireAuth } from "../middleware/auth.ts";


const book = Router();
book.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Welcome to the book API"
    })
})
book.get("/all", getBooks)
book.get("/find", getBook);

book.use(requireAuth)
book.post("/new", createBook);
book.patch("/update",checkOwnership, updateBook);
book.delete("/delete", deleteBook);






export default book;