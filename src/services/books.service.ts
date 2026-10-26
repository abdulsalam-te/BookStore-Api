import { AppError } from "../common/App-error.ts";
import type { CreateBookBodyType, UpdateBookBodyType } from "../interfaces/book.schema.ts";
import { bookRepository } from "../repositories/book.repository.ts";

export async function addBook(data: CreateBookBodyType) {
    
  const book = await bookRepository.createBook(data);
  console.log(book);
  if (!book) {
    console.log("Book not created");
    // throw new Error("Book not created");
  } 
  return book;
};

export async function findAllBooks({authorId, limit}:{authorId: number| undefined; limit: number| undefined}) {
    const books = await bookRepository.findAll({authorId, limit});
    return books;
};

export async function findById(id:number) {
    const book = await bookRepository.findOne(id);
     if (!book) {
      throw AppError.notFound("Book not found");
    }
    return book
};

export async function UpdateBook(id:number, data: UpdateBookBodyType) {
    const book = await bookRepository.findOne(id);
    if (!book) {
      throw AppError.notFound("Book not found");
    }
    const updatedbook = await bookRepository.updateBook(id, data);
    return updatedbook;
};


export async function delBook(id:number) {
    const book = await bookRepository.findOne(id);
    if (!book) {
      throw AppError.notFound("Book not found");
    };
    const deletedbook = await bookRepository.deleteBook(id);
    return deletedbook;
};