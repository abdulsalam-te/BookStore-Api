import type { NextFunction, Request, Response } from "express";
import {
  addBook,
  delBook,
  findAllBooks,
  findBookById,
  updateBook,
} from "../services/books.service.ts";
import {
  CreateBookBody,
  getBookQuerySchema,
  UpdateBookBody,
} from "../validations/book.validation.ts";

export async function createBook(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const input = CreateBookBody.safeParse(req.body);
  if (!input.success)
    return res.status(400).json({
      code: "error",
      message: "Invalid book data",
      errors: input.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    });
  const ownerId = (req as any).user.id;
  try {
    const book = await addBook(ownerId, input.data);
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
    const input = UpdateBookBody.safeParse(req.body);
    if (!input.success)
      return res.status(400).json({
        code: "error",
        message: "Invalid book data",
        errors: input.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      });
    const book = await updateBook(id, input.data);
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
    const input = getBookQuerySchema.safeParse(req.query);
    if (!input.success)
      return res.status(400).json({
        code: "error",
        message: "Invalid book data",
        errors: input.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      });
    const books = await findAllBooks(input.data);
    res.status(200).json({
      success: true,
      message: "Books retrived successfully",
      data: books,
    });
  } catch (error) {
    next(error);
  }
}
