import { z } from "zod";

export const CreateBookBody= z.strictObject({
    // id: z.coerce.number().int().positive(),
    title: z.string().min(2, "Title must be at 2 characters"),
    authorId: z.coerce.number().int().positive(),
    price: z.number(),
    ownerId: z.coerce.number().int().positive()
})

export const UpdateBookBody = CreateBookBody.partial().refine(
    (data) => Object.keys(data).length > 0, {
        message: "At least one field must be provided"
    }
)

export const CreateBookParams = z.object({
    body: CreateBookBody
})

export const UpdateBookParams = z.object({
    id: z.coerce.number().int().positive(),
    body: UpdateBookBody
})


export type CreateBookBodyType = z.infer<typeof CreateBookBody>
export type UpdateBookBodyType = z.infer<typeof UpdateBookBody>