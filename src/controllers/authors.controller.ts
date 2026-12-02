import type { NextFunction, Request, Response } from "express";
import { addAuthor, deleteAuthor, findAuthors, getAuthorById, updateAuthor } from "../services/authors.service.ts";
import { UpdateBookBody } from "../validations/book.validation.ts";
import { updateAuthorBody } from "../validations/author.validation.ts";

export async function createAuthor(req: Request, res: Response, next: NextFunction){
    const name = req.body.name;
    if(!name){
         return res.status(400).json({message: "Name is required"});
    };
    try {
        const author = await addAuthor({name})
        res.status(201).json({
            success: true,
            message: "Author successfully created",
            author})
    } catch (error) {
        next(error) 
    }
};

export async function getAuthors(req: Request, res: Response, next: NextFunction){

    try {
        const authors = await findAuthors();
        res.status(200).json({
            success: true,
            message: "Authors successfully retrieved",
            authors})
    } catch (error) {
        next(error)
    }
};

export async function getAuthor(req: Request, res: Response, next: NextFunction){
    const id = req.params.id as string;
    try {
        const author = await getAuthorById(id);
        res.status(200).json({
            success: true,
            message: "Author successfully retrieved",
            author})
    } catch (error) {
        next(error)
    }
};

export async function UpdateAuthor(req: Request, res: Response, next: NextFunction){
    const id = req.params.id as string;
    try {
       const input = updateAuthorBody.safeParse(req.body);
       if(!input.success) return res.status(400).json({
        code: "error",
        message: "Invalid Author data",
        errors: input.error.issues.map(issue => ({
            field: issue.path.join("."),
            message: issue.message
        }))
       })
        
       const updatedAuthor = await updateAuthor(id,input.data);
        res.status(200).json({
            success: true,
            message: "Author successfully updated",
            author: updatedAuthor})
    } catch (error) {
        next(error)
    }
};

export async function DeleteAuthor(req: Request, res: Response, next: NextFunction){
    const id = req.params.id as string;
    try {
        await deleteAuthor(id);
        res.status(204).json({
            success: true,
            message: "Author successfully deleted"})
    } catch (error) {
        next(error)
    }
};