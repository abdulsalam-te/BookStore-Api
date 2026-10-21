import { AppError } from "../common/App-error.ts";
import type { CreateBookBodyType, UpdateBookBodyType } from "../interfaces/book.schema.ts";
import prisma from "../utils/prisma.ts";

export const bookRepository = {
  async createBook(data: CreateBookBodyType) {
    // const existingBook = await prisma.book.findUnique({
    //   where: { em: data.id },
    // });
    // if (existingBook) {
    //   throw AppError.conflict("Book already exists");
    // }
    const book = await prisma.book.create({ data });
    return book;
  },

  async findOne(id: number) {
    const book = await prisma.book.findUnique({
      where: { id },
    });
    if (!book) {
      throw AppError.notFound("Book not found");
    }
    return book;
  },

  async findAll() {
    return await prisma.book.findMany();
  },

  async UpdateBook(id: number, data: UpdateBookBodyType) {
    const book = await prisma.book.findUnique({
      where: { id },
    });
    if (!book) {
      throw AppError.notFound("Book not found");
    }
    return await prisma.book.update({
      where: { id },
      data,
    });
  },

  async deleteBook(id: number) {
    const book = await prisma.book.findUnique({
      where: { id },
    });
    if (!book) {
      throw AppError.notFound("Book not found");
    }
    return await prisma.book.delete({
      where: { id },
    });
  },
};
