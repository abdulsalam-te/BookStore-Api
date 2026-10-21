import type { CreateAuthorBodyType } from "../interfaces/author.schema.ts";
import { authorRepository } from "../repositories/author.repository.ts";

export async function addAuthor(data: CreateAuthorBodyType){
    const author = await authorRepository.createAuthor(data);
    return author;
};


export async function findAuthors(){
    const authors = await authorRepository.findAll();
    return authors;
};

export async function getAuthorById(id: number){
    const author = await authorRepository.findOne(id);
    return author;
};

export async function updateAuthor(id: number, data: CreateAuthorBodyType){
    const author = await authorRepository.updateAuthor(id, data);
    return author;
};

export async function deleteAuthor(id: number){
    const author = await authorRepository.deleteAuthor(id);
    return author;
}
