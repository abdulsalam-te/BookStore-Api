import { z } from "zod";

export const SignUpSchema = z.strictObject({
    name: z.string().trim(),
    email: z.email().lowercase().trim(),
    password: z.string().min(8, "password must atleast 8 characters")
})

export const CreateLoginSchema = z.strictObject({
    email: z.email().lowercase(),
    password: z.string().min(8, "password must atleast 8 characters") 
});

export type SignUpInput = z.infer<typeof SignUpSchema>;
export type LogInInput = z.infer<typeof CreateLoginSchema>;