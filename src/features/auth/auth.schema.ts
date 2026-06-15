import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().min(1, "Email is required").email("Enter a valid email address"),
  password: z.string().min(1, "Password is required").min(6, "Password must be at least 6 characters")
});

export const requestPasswordResetOtpSchema = z.object({
  email: z.string().min(1, "Email is required").email("Enter a valid email address"),
  agencySlug: z.string().trim().toLowerCase().max(255).optional().or(z.literal(""))
});

export const resetPasswordWithOtpSchema = z
  .object({
    email: z.string().min(1, "Email is required").email("Enter a valid email address"),
    agencySlug: z.string().trim().toLowerCase().max(255).optional().or(z.literal("")),
    resetToken: z.string().trim().min(32, "Invalid reset link").optional().or(z.literal("")),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string().min(1, "Confirm your password")
  })
  .refine((data) => Boolean(data.resetToken), {
    message: "Use the reset link from your registered email",
    path: ["resetToken"]
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"]
  });

export type LoginInput = z.infer<typeof loginSchema>;
export type RequestPasswordResetOtpInput = z.infer<typeof requestPasswordResetOtpSchema>;
export type ResetPasswordWithOtpInput = z.infer<typeof resetPasswordWithOtpSchema>;
