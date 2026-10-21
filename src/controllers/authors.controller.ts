import type { NextFunction, Request, Response } from "express";
import { addAuthor, findAuthors } from "../services/authors.services.ts";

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
}