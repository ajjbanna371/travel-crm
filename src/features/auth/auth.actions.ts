"use server";

import { redirect } from "next/navigation";
import { loginSchema, requestPasswordResetOtpSchema, resetPasswordWithOtpSchema, type LoginInput, type RequestPasswordResetOtpInput, type ResetPasswordWithOtpInput } from "@/features/auth/auth.schema";
import { loginWithPassword } from "@/features/auth/auth.service";
import { requestPasswordResetOtp, resetPasswordWithOtp } from "@/features/auth/password-reset.service";
import { getSession } from "@/lib/session";
import { createSession, destroySession } from "@/lib/session";

export type LoginActionState = {
  success: boolean;
  error?: string;
  message?: string;
};

export async function loginAction(input: LoginInput): Promise<LoginActionState> {
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid login details" };
  }

  const result = await loginWithPassword(parsed.data);
  if (!result.ok) {
    return { success: false, error: result.error };
  }

  await createSession(result.session);
  redirect(result.redirectTo);
}

export async function requestPasswordResetOtpAction(input: RequestPasswordResetOtpInput): Promise<LoginActionState> {
  const parsed = requestPasswordResetOtpSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid reset details" };
  }

  const result = await requestPasswordResetOtp(parsed.data);
  return result.ok ? { success: true, message: result.message } : { success: false, error: result.error };
}

export async function resetPasswordWithOtpAction(input: ResetPasswordWithOtpInput): Promise<LoginActionState> {
  const parsed = resetPasswordWithOtpSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid reset details" };
  }

  const result = await resetPasswordWithOtp(parsed.data);
  return result.ok ? { success: true, message: result.message } : { success: false, error: result.error };
}

export async function logoutAction() {
  const session = await getSession();
  await destroySession();
  redirect(getLogoutRedirectPath(session?.userRole));
}

function getLogoutRedirectPath(userRole?: string | null) {
  switch (userRole) {
    case "SUPER_ADMIN":
      return "/login";
    case "DRIVER":
      return "/driver/login";
    case "AGENCY_ADMIN":
    case "STAFF":
    default:
      return "/login";
  }
}
