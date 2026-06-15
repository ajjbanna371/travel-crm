import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters")
});

export const searchSchema = z.object({
  query: z.string().trim().optional(),
  status: z.string().optional(),
  page: z.coerce.number().int().positive().default(1)
});

export type LoginInput = z.infer<typeof loginSchema>;
