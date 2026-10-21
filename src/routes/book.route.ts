import { Router } from "express";
import { createBook, getBook, getBooks } from "../controllers/books.controller.ts";


const book = Router();
book.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Welcome to the book API"
    })
})
book.get("/all", getBooks)

book.post("/new", createBook);
book.get("/find", getBook);






export default book;