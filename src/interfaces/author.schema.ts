import { z } from "zod";

export const createAuthorBoby = z.strictObject({
    name: z.string().min(2, "Name must be at least 2 characters"),
});

export const updateAuthorBoby = z.strictObject({
    name: z.string().min(2, "Name must be at least 2 characters"),
})

export type CreateAuthorBodyType = z.infer<typeof createAuthorBoby>;
export type UpdateAuthorBodyType = z.infer<typeof updateAuthorBoby>;