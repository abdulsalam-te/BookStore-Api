import { Prisma } from "../../generated/prisma/client.ts";
import { AppError } from "../common/App-error.ts";
import type {
  CreateBookBodyType,
  GetBookInput,
  UpdateBookBodyType,
} from "../validations/book.validation.ts";
import prisma from "../utils/prisma.ts";
import { addAuthor } from "./authors.service.ts";

interface BookBodyType {
  title?: string;
  price?: number;
  mode?: "existing" | "new";
  author?: {
    name: string;
  };
  authorId?: string;
}
export async function addBook(id: string, data: BookBodyType) {
  console.log(data)
  try {
    return await prisma.$transaction(async (tx) => {
      let book;
      if (data.mode === "existing") {
       const bk = await tx.book.create({
          data: {
            title: data.title!,
            price: new Prisma.Decimal(data.price!),
            authorId: data.authorId!,
            ownerId: id,
          },
        });

        book = bk;

      } 
      if(data.mode === "new") {
        const name = data.author?.name!
        const author = await addAuthor({name})

        const authorId = author.id;
        const authorName = author.name;

        const bk = await tx.book.create({
          data: {
            title: data.title!,
            price: new Prisma.Decimal(data.price!),
            authorId: authorId,
            ownerId: id,
          },
        });
        book = { authorName, ...bk };
      }
      return book;
    });
  } catch (error) {
    throw error;
  }
}

export async function findAllBooks(input: GetBookInput) {
  const authorId = input.authorId;
  const books = await prisma.book.findMany({
    where: { ...(input.authorId && { authorId }) },
    take: input.limit,
  });
  return books;
}

export async function findBookById(id: string) {
  const book = await prisma.book.findFirst({
    where: { id },
  });
  if (!book) {
    throw AppError.notFound("Book not found");
  }
  return book;
}

export async function updateBook(id: string, data: UpdateBookBodyType) {
  const book = await findBookById(id);
  if (!book) {
    throw AppError.notFound("Book not found");
  }
  const updatedbook = await prisma.book.update({
    where: { id },
    data: {
      title: data.title ?? book.title,
      price: new Prisma.Decimal(data.price ?? book.price),
      authorId: data.authorId ?? book.authorId,
    },
  });
  return updatedbook;
}

export async function delBook(id: string) {
  try {
    const book = await findBookById(id);
    if (!book) {
      throw AppError.notFound("Book not found");
    }
    const deletedbook = await prisma.book.delete({
      where: { id },
    });
    return deletedbook;
  } catch (error) {
    throw error;
  }
}
