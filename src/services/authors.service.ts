import { AppError } from "../common/App-error.ts";
import type { CreateAuthorBodyType } from "../validations/author.validation.ts";
import prisma from "../utils/prisma.ts";

export async function addAuthor(data: CreateAuthorBodyType) {
  const author = await prisma.author.create({
    data: {
      name: data.name.trim(),
    },
  });
  if (!author) {
    throw AppError.badRequest("Author not created");
  }
  return author;
}

export async function findAuthors() {
  const authors = await prisma.author.findMany();
  return authors;
}

export async function getAuthorById(id: string) {
  const author = await prisma.author.findFirst({
    where: { id },
  });

  if (!author) {
    throw AppError.notFound("Author not found");
  }
  return author;
}

export async function updateAuthor(id: string, data: CreateAuthorBodyType) {
  try {
    const existing = await getAuthorById(id);
    if (!existing) {
      throw AppError.notFound("Author not found");
    }
    const author = await prisma.author.update({
      where: { id },
      data: {
        name: data.name ?? existing.name,
      },
    });

    return author;
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    throw error;
  }
}

export async function deleteAuthor(id: string) {
  const existing = await getAuthorById(id);
  if (!existing) {
    throw AppError.notFound("Author not found");
  }
  const author = await prisma.author.delete({
    where: { id },
  });
  return author;
}
