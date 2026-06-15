import { redirect } from "next/navigation";
import { and, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { agencies, users } from "@/db/schema";
import { getDashboardPathByRole } from "@/lib/auth";
import { getSession } from "@/lib/session";
import type { AuthRole, AuthUser } from "@/features/auth/auth.types";

export async function getCurrentUser(): Promise<AuthUser | null> {
  const session = await getSession();
  if (!session) return null;

  const [user] = await db
    .select({
      id: users.id,
      agencyId: users.agencyId,
      name: users.name,
      email: users.email,
      mobile: users.mobile,
      userRole: users.userRole,
      roleId: users.roleId,
      isActive: users.isActive,
      agencyName: agencies.name,
      agencySlug: agencies.slug,
      agencyStatus: agencies.status
    })
    .from(users)
    .leftJoin(agencies, eq(users.agencyId, agencies.id))
    .where(and(eq(users.id, session.userId), isNull(users.deletedAt)))
    .limit(1);

  if (!user || !user.isActive) return null;

  return {
    id: user.id,
    agencyId: user.agencyId,
    name: user.name,
    email: user.email,
    mobile: user.mobile,
    userRole: user.userRole,
    roleId: user.roleId,
    isActive: user.isActive,
    agency:
      user.agencyId && user.agencyName && user.agencySlug && user.agencyStatus
        ? {
            id: user.agencyId,
            name: user.agencyName,
            slug: user.agencySlug,
            status: user.agencyStatus
          }
        : null
  };
}

export async function requireCurrentUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

export async function requireSuperAdmin() {
  return requireUserRole(["SUPER_ADMIN"], "/login");
}

export async function requireAgencyUser() {
  const user = await requireUserRole(["AGENCY_ADMIN", "STAFF"], "/login");
  return user;
}

export async function requireDriver() {
  return requireUserRole(["DRIVER"], "/driver/login");
}

export function isSuperAdminUser(user: AuthUser | null | undefined) {
  return user?.userRole === "SUPER_ADMIN";
}

async function requireUserRole(allowedRoles: AuthRole[], loginPath: string) {
  const user = await getCurrentUser();
  if (!user) redirect(loginPath);
  if (!allowedRoles.includes(user.userRole)) redirect(getDashboardPathByRole(user.userRole));
  return user;
}
