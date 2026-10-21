import { AppError } from "../common/App-error.ts";
import type { CreateAuthorBodyType, UpdateAuthorBodyType } from "../interfaces/author.schema.ts";
import prisma from "../utils/prisma.ts";

export const authorRepository = {

    async createAuthor(data: CreateAuthorBodyType) {
        const author = await prisma.author.create({ data });
        return author;
      },

      async findOne(id: number) {
        const author = await prisma.author.findUnique({
          where: { id },
        });
        if (!author) {
          throw AppError.notFound("Author not found");
        }
        return author;
      },

      async findAll() {
        return await prisma.author.findMany();
      },

      async updateAuthor(id: number, data: UpdateAuthorBodyType) {
        const author = await prisma.author.findUnique({
          where: { id },
        });

        if (!author) {
          throw AppError.notFound("Author not found");
        }

        const updatedAuthor = await prisma.author.update({
          where: { id },
          data,
        });

        return updatedAuthor;
      },

      async deleteAuthor(id: number) {
        const author = await prisma.author.findUnique({
          where: { id },
        });

        if (!author) {
          throw AppError.notFound("Author not found");
        }

        await prisma.author.delete({
          where: { id },
        });
      },
}