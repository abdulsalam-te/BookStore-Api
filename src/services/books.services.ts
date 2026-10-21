import { AppError } from "../common/App-error.ts";
import type { CreateBookBodyType } from "../interfaces/book.schema.ts";
import { bookRepository } from "../repositories/book.repository.ts";

export async function addBook(data: CreateBookBodyType) {
       const { title, authorId, price } = data;
   if(!title || !authorId || !price){
    throw  AppError.badRequest("Please provide all required fields")
   }
  const book = await bookRepository.createBook(data);
  console.log(book);
  if (!book) {
    console.log("Book not created");
    throw new Error("Book not created");
  } 
  return book;
};

export async function findAllBooks() {
    const books = await bookRepository.findAll();
    return books;
};

export async function findById(id:number) {
    const book = await bookRepository.findOne(id);
    return book
}