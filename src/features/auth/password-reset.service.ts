import { createHash, randomBytes } from "crypto";
import { and, desc, eq, gt, isNull } from "drizzle-orm";
import { db } from "@/db";
import { agencies, passwordResetOtps, users } from "@/db/schema";
import { hashPassword } from "@/lib/password";
import { sendPlatformEmail } from "@/lib/platform-email";
import type { RequestPasswordResetOtpInput, ResetPasswordWithOtpInput } from "@/features/auth/auth.schema";

const RESET_TTL_MINUTES = 10;
const RESET_SENT_MESSAGE = "If the account details match, a password reset link has been sent to the registered email.";
const INVALID_RESET_MESSAGE = "Invalid or expired reset link.";

export async function requestPasswordResetOtp(input: RequestPasswordResetOtpInput) {
  const email = input.email.trim().toLowerCase();
  const agencySlug = clean(input.agencySlug);
  const account = await findResettableUser(email, agencySlug);

  if (!account) {
    return { ok: true, message: RESET_SENT_MESSAGE };
  }

  const resetToken = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + RESET_TTL_MINUTES * 60 * 1000);
  const resetUrl = buildResetUrl(email, resetToken, account.agency?.slug ?? null);

  await db.delete(passwordResetOtps).where(and(eq(passwordResetOtps.userId, account.user.id), isNull(passwordResetOtps.usedAt)));
  await db.insert(passwordResetOtps).values({
    userId: account.user.id,
    agencyId: account.user.agencyId,
    email,
    otpHash: hashResetSecret(account.user.id, resetToken),
    expiresAt
  });

  const result = await sendPlatformEmail({
    to: email,
    subject: "TravelCRM password reset link",
    body: [
      `Hello ${account.user.name},`,
      "",
      "Use this secure link to reset your TravelCRM password:",
      resetUrl,
      "",
      `This link expires in ${RESET_TTL_MINUTES} minutes and can be used only once.`,
      "",
      account.agency?.name ? `Agency: ${account.agency.name}` : "Account: Platform administration",
      "",
      "If you did not request this, ignore this email."
    ].join("\n")
  });

  if (result.status !== "sent") {
    return { ok: false, error: result.status === "skipped" ? result.reason : result.error };
  }

  return { ok: true, message: RESET_SENT_MESSAGE };
}

export async function resetPasswordWithOtp(input: ResetPasswordWithOtpInput) {
  const email = input.email.trim().toLowerCase();
  const agencySlug = clean(input.agencySlug);
  const account = await findResettableUser(email, agencySlug);

  if (!account) {
    return { ok: false, error: INVALID_RESET_MESSAGE };
  }
  const resetSecret = input.resetToken || "";

  const [reset] = await db
    .select()
    .from(passwordResetOtps)
    .where(and(eq(passwordResetOtps.userId, account.user.id), eq(passwordResetOtps.email, email), eq(passwordResetOtps.otpHash, hashResetSecret(account.user.id, resetSecret)), isNull(passwordResetOtps.usedAt), gt(passwordResetOtps.expiresAt, new Date())))
    .orderBy(desc(passwordResetOtps.createdAt))
    .limit(1);

  if (!reset) {
    return { ok: false, error: INVALID_RESET_MESSAGE };
  }

  await db.transaction(async (tx) => {
    await tx.update(users).set({ passwordHash: await hashPassword(input.password), updatedAt: new Date() }).where(eq(users.id, account.user.id));
    await tx.update(passwordResetOtps).set({ usedAt: new Date() }).where(eq(passwordResetOtps.id, reset.id));
  });

  return { ok: true, message: "Password reset successfully. Sign in with your new password." };
}

async function findResettableUser(email: string, agencySlug?: string | null) {
  const [row] = await db
    .select({
      user: {
        id: users.id,
        agencyId: users.agencyId,
        name: users.name,
        email: users.email,
        userRole: users.userRole,
        isActive: users.isActive
      },
      agency: {
        id: agencies.id,
        name: agencies.name,
        slug: agencies.slug,
        status: agencies.status
      }
    })
    .from(users)
    .leftJoin(agencies, eq(users.agencyId, agencies.id))
    .where(and(eq(users.email, email), isNull(users.deletedAt)))
    .limit(1);

  if (!row || !row.user.isActive || row.user.userRole === "CUSTOMER") return null;
  if (row.user.agencyId) {
    if (!row.agency || row.agency.status !== "ACTIVE") return null;
    if (agencySlug && row.agency.slug !== agencySlug) return null;
  }
  if (!row.user.agencyId && agencySlug) return null;

  return row;
}

function hashResetSecret(userId: string, secret: string) {
  return createHash("sha256").update(`${userId}:${secret}:${process.env.JWT_SECRET ?? "travelcrm-reset"}`).digest("hex");
}

function clean(value?: string | null) {
  const trimmed = value?.trim().toLowerCase();
  return trimmed ? trimmed : null;
}

function buildResetUrl(email: string, resetToken: string, agencySlug?: string | null) {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const url = new URL("/login", baseUrl);
  url.searchParams.set("resetEmail", email);
  url.searchParams.set("resetToken", resetToken);
  if (agencySlug) url.searchParams.set("agencySlug", agencySlug);
  return url.toString();
}
