import { and, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { agencies, users } from "@/db/schema";
import { getDashboardPathByRole } from "@/lib/auth";
import { verifyPassword } from "@/lib/password";
import type { AuthResult } from "@/features/auth/auth.types";
import type { LoginInput } from "@/features/auth/auth.schema";

const INVALID_LOGIN = "Invalid email or password";
const INACTIVE_AGENCY = "Your agency account is not active";

export async function loginWithPassword(input: LoginInput): Promise<AuthResult> {
  try {
    // Future: add IP/user-agent rate limiting before the database lookup.
    const normalizedEmail = input.email.trim().toLowerCase();

    const [user] = await db
      .select()
      .from(users)
      .where(and(eq(users.email, normalizedEmail), isNull(users.deletedAt)))
      .limit(1);

    if (!user) {
      return { ok: false, error: INVALID_LOGIN };
    }

    const passwordValid = await verifyPassword(input.password, user.passwordHash);
    if (!passwordValid) {
      return { ok: false, error: INVALID_LOGIN };
    }

    if (user.userRole === "CUSTOMER") {
      return { ok: false, error: INVALID_LOGIN };
    }

    let redirectTo = getDashboardPathByRole(user.userRole);
    let agencyId: string | null = user.agencyId ?? null;

    if (user.agencyId) {
      const [agency] = await db
        .select({ id: agencies.id, status: agencies.status })
        .from(agencies)
        .where(and(eq(agencies.id, user.agencyId), isNull(agencies.deletedAt)))
        .limit(1);

      if (!agency) {
        return { ok: false, error: INACTIVE_AGENCY };
      }

      if (agency.status !== "ACTIVE") {
        return { ok: false, error: INACTIVE_AGENCY };
      }
      agencyId = agency.id;
    }

    if (!user.isActive) {
      return { ok: false, error: INVALID_LOGIN };
    }

    const session = {
      userId: user.id,
      agencyId,
      userRole: user.userRole,
      roleId: user.roleId ?? null,
      email: user.email,
      name: user.name
    };

    return {
      ok: true,
      session,
      redirectTo
    };
  } catch {
    return { ok: false, error: INVALID_LOGIN };
  }
}
