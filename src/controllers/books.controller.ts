import type { NextFunction, Request, Response } from "express";
import {
  addBook,
  delBook,
  findAllBooks,
  findById,
  UpdateBook,
} from "../services/books.service.ts";
import { AppError } from "../common/App-error.ts";
import { addAuthor } from "../services/authors.service.ts";

export async function createBook(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const { title, price, authorId, name } = req.body;
  const ownerId = (req as any).user.id;
  // if(!name || name.trim() === ""){
  //   return next(AppError.badRequest("name of author is required"));
  // }
  if (!title || title.trim() === "") {
    return next(AppError.badRequest("title is required"));
  }
  if (!authorId) {
    return next(AppError.badRequest("authorId is required"));
  }
  if (typeof price !== "number") {
    return next(AppError.badRequest("price must be a positive number"));
  }
  // let authorId: number = authorid;
  try {
  //   if(name){
  //     const author = await addAuthor({name});
  //     authorId = author.id;
  //   }
    
    const book = await addBook({ title, authorId, price, ownerId });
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
  const id = Number(req.query.id);
  try {
    const book = await findById(id);
    res.status(200).json({
      success: true,
      message: "Book successfully retrieved",
      book,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateBook(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const id = Number(req.query.id);
  try {
    const book = await UpdateBook(id, req.body);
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
  const id = Number(req.query.id);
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
  const limit = req.query.limit ? Number(req.query.limit) : undefined;
  const authorId = req.query.authorId ? Number(req.query.authorId) : undefined;
  try {
    const books = await findAllBooks({ authorId, limit });
    res.status(200).json({
      success: true,
      message: "Books retrived successfully",
      data: books,
    });
  } catch (error) {
    next(error);
  }
}
