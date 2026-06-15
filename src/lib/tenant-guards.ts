import { redirect } from "next/navigation";
import { getDashboardPathByRole } from "@/lib/auth";
import { requireTenant, type TenantContext } from "@/lib/tenant";
import { getCurrentUser } from "@/lib/current-user";
import type { AuthRole } from "@/features/auth/auth.types";

export async function requireActionUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

export async function requireActionTenant(): Promise<TenantContext> {
  return requireTenant();
}

export async function requireActionRole(roles: AuthRole[]) {
  const user = await requireActionUser();
  if (!roles.includes(user.userRole)) redirect(getDashboardPathByRole(user.userRole));
  return user;
}

export async function requireActionPermission(_permissionKey: string) {
  const { assertPermission } = await import("@/lib/permissions");
  await assertPermission(_permissionKey);
  return requireActionTenant();
}

export async function requireActionModule(moduleKey: Parameters<typeof import("@/lib/module-access").requireModuleAccess>[0]) {
  const { requireModuleAccess } = await import("@/lib/module-access");
  return requireModuleAccess(moduleKey);
}
