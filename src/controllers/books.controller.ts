import type { NextFunction, Request, Response } from "express";
import {
  addBook,
  delBook,
  findAllBooks,
  findBookById,
  updateBook,
} from "../services/books.service.ts";
import { getBooksQuerySchema } from "../validations/book.validation.ts";


export async function createBook(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  
  const ownerId = (req as any).user.sub;
  try {
    const book = await addBook(ownerId, req.body);
    res.status(201).json({
      success: true,
      message: "Book successfully created",
      book,
    });
  } catch (error) {
    next(error);
  }
}

export async function getBook(req: Request, res: Response, next: NextFunction) {
  try {
    const id = req.params.id as string;
    const book = await findBookById(id);
    res.status(200).json({
      success: true,
      message: "Book successfully retrieved",
      book,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateBookctrl(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const id = req.params.id as string;
  try {
    const book = await updateBook(id, req.body);
    res.status(200).json({
      success: true,
      message: "Book successfully updated",
      book,
    });
  } catch (error) {
    console.log(error);
    next(error);
  }
}

export async function deleteBook(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const id = req.params.id as string;
  try {
    const book = await delBook(id);
    res.status(204).json({
      success: true,
      message: "Book successfully deleted",
    });
  } catch (error) {
    next(error);
  }
}

export async function getBooks(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const input = getBooksQuerySchema.parse(req.query);
    const books = await findAllBooks(input);
    res.status(200).json({
      success: true,
      message: "Books retrived successfully",
      data: books,
    });
  } catch (error) {
    next(error);
  }
}
