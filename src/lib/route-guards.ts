import { redirect } from "next/navigation";
import { getDashboardPathByRole } from "@/lib/auth";
import { getCurrentUser } from "@/lib/current-user";
import { requireTenant } from "@/lib/tenant";
import { requireModuleAccess } from "@/lib/module-access";
import { requirePermission as requirePagePermission } from "@/lib/permissions";
import type { AuthRole } from "@/features/auth/auth.types";
import type { ModuleKey } from "@/db/schema";

export async function requireRole(allowedRoles: AuthRole[]) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (!allowedRoles.includes(user.userRole)) redirect(getDashboardPathByRole(user.userRole));
  return user;
}

export async function requireAgencyStatus() {
  return requireTenant();
}

export async function requirePermission(_permissionKey: string) {
  await requireTenant();
  return requirePagePermission(_permissionKey);
}

export async function requireAuditView() {
  return requirePermission("audit.view");
}

export async function requireModule(moduleKey: ModuleKey) {
  return requireModuleAccess(moduleKey);
}
