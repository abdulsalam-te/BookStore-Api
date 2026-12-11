import { z } from "zod";

export const createAuthorBody = z.strictObject({
    name: z.string().min(2, "Name must be at least 2 characters"),
});

export const updateAuthorBody = z.strictObject({
    name: z.string().min(2, "Name must be at least 2 characters"),
})

export type CreateAuthorBodyType = z.infer<typeof createAuthorBody>;
export type UpdateAuthorBodyType = z.infer<typeof updateAuthorBody>;