import { z } from "zod";

const requiredText = z.string().trim().min(2).max(160);
const optionalText = z.string().trim().max(240).optional().or(z.literal(""));

export const agencyRegistrationSchema = z
  .object({
    agencyName: requiredText,
    ownerName: requiredText,
    ownerEmail: z.string().trim().email().toLowerCase(),
    ownerMobile: z.string().trim().min(7).max(30),
    businessEmail: z.string().trim().email().toLowerCase().optional().or(z.literal("")),
    businessPhone: optionalText,
    address: optionalText,
    city: optionalText,
    state: optionalText,
    country: z.string().trim().min(2).max(80).default("India"),
    password: z.string().min(8).max(100),
    confirmPassword: z.string().min(8).max(100)
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match."
  });

export type AgencyRegistrationInput = z.infer<typeof agencyRegistrationSchema>;
