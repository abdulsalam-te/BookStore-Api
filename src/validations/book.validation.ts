import { z } from "zod";
import { createAuthorBody } from "./author.validation.ts";
import author from "../routes/author.route.ts";

export const CreateBookBody = z
  .strictObject({
    title: z.string().trim().min(2, "Title must be at 2 characters"),
    price: z.coerce.number().positive(),
    mode: z.enum(["existing", "new"]).default("existing"),
    authorId: z.string().trim().optional(),
    author: createAuthorBody.optional(),
  })
  .refine(
    (data) => {
      if (data.mode === "existing") {
        return !!data.authorId && !data.author;
      }
      if (data.mode === "new") {
        return !!data.author && !data.authorId;
      }
      return false;
    },
    {
      message: `mode is "existing",  "Author ID is required when mode is existing" and "Author details are required when mode is new"`,
    },
  );
export const UpdateBookBody = z
  .strictObject({
    title: z.string().trim().min(2, "Title must be atleast 2 characters"),
    price: z.coerce.number().positive(),
    authorId: z.string().trim(),
  })
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided",
  });


export const getBooksQuerySchema = z.object({
  limit: z.coerce.number().min(1).max(100).default(10),
  authorId: z.string().trim().optional(),
});

export const getBookQuery = z.object({
  id: z.string().trim()
}) 

export const UpdateBookParams = z.object({
  id: z.coerce.number().int().positive(),
  body: UpdateBookBody,
});

export type CreateBookBodyType = z.infer<typeof CreateBookBody>;
export type UpdateBookBodyType = z.infer<typeof UpdateBookBody>;
export type GetBookInput = z.infer<typeof getBooksQuerySchema>;
