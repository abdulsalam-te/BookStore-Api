import type { NextFunction, Request, Response } from "express";
import { addAuthor, deleteAuthor, findAuthors, getAuthorById, updateAuthor } from "../services/authors.service.ts";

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
    const id = Number(req.params.id);
    if(Number.isNaN(id)){
        return res.status(400).json({message: "Invalid author ID"});
    };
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
    const id = Number(req.params.id);
    if(Number.isNaN(id)){
        return res.status(400).json({message: "Invalid author ID"})
    }
    const name = req.body.name;
    if(!name){
        return res.status(400).json({message: "Name is required"});
    };
    try {
        const author = await getAuthorById(id);
        if(!author){
            return res.status(404).json({message: "Author not found"});
        };
        
       const updatedAuthor = await updateAuthor(id, {name});
        res.status(200).json({
            success: true,
            message: "Author successfully updated",
            author: updatedAuthor})
    } catch (error) {
        next(error)
    }
};

export async function DeleteAuthor(req: Request, res: Response, next: NextFunction){
    const id = Number(req.params.id);
    try {
        const author = await getAuthorById(id);
        if(!author){
            return res.status(404).json({message: "Author not found"});
        };
        await deleteAuthor(id);
        res.status(204).json({
            success: true,
            message: "Author successfully deleted"})
    } catch (error) {
        next(error)
    }
};