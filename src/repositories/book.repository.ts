import { AppError } from "../common/App-error.ts";
import type {
  CreateBookBodyType,
  UpdateBookBodyType,
} from "../interfaces/book.schema.ts";
import prisma from "../utils/prisma.ts";
import { Prisma } from "../../generated/prisma/client.ts";

export const bookRepository = {
  async createBook(data: CreateBookBodyType) {
    const book = await prisma.book.create({
      data: {
        title: data.title.trim(),
        price: new Prisma.Decimal(data.price),
        authorId: data.authorId,
        ownerId: data.ownerId,
      },
    });
    return book;
  },

  async findOne(id: number) {
    const book = await prisma.book.findUnique({
      where: { id },
    });
    return book;
  },

  async findAll({
    authorId,
    limit,
  }: {
    authorId: number | undefined;
    limit: number | undefined;
  }) {
    return await prisma.book.findMany({
      where: { authorId },
      orderBy: { id: "asc" },
      take: limit,
    });
  },

  async updateBook(id: number, data: UpdateBookBodyType) {
    const book = await prisma.book.update({
      where: { id },
      data, })
      return book;
  //   }) // await prisma.book.findUnique({
  //     where: { id },
  //   });
  //   if(book) {
  //     console.log
  //     return ;
  // } 
  },  
  
  async deleteBook(id: number) {
    const book = await prisma.book.findUnique({
      where: { id },
    });
    return await prisma.book.delete({
      where: { id },
    });
  },
};
