import type { NextFunction, Request, Response } from "express";
import { addBook, findAllBooks, findById } from "../services/books.services.ts";
import type { CreateBookBodyType } from "../interfaces/book.schema.ts";


export async function createBook(req: Request, res:Response, next: NextFunction){
try {
    const data : CreateBookBodyType = req.body
    const book = await addBook(data)
    res.status(201).json({
        success: true,
        message: "Book successfully created",
        book})
    
} catch (error) {
    next(error)
}
}

export async function getBook(req: Request, res: Response, next: NextFunction){
    const id = Number(req.query.id);
    try{
        const book = await findById(id);
        res.status(200).json({
            success: true,
            message: "Book successfully retrieved",
            book
        })
    }catch(error){
        next(error)
    }
}

export async function updateBook(req: Request, res: Response, next: NextFunction){
    
}

// export async function deleteBook(req, res){

// }

export async function getBooks(req: Request, res: Response, next: NextFunction){
    try {
        const books = await findAllBooks();
        res.status(200).json({
            success: true,
            message: "Books retrived successfully",
            data: books
        })
    } catch (error) {
        next(error)
        
    }
}