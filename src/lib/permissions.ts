import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/current-user";
import { userHasAllPermissions, userHasAnyPermission, userHasPermission } from "@/features/permissions/permissions.service";
import type { PermissionKey } from "@/features/permissions/permissions.constants";

export class PermissionDeniedError extends Error {
  constructor(message = "Permission denied") {
    super(message);
    this.name = "PermissionDeniedError";
  }
}

export async function hasPermission(permissionKey: PermissionKey | string) {
  const user = await getCurrentUser();
  if (!user) return false;
  if (user.userRole === "AGENCY_ADMIN") return true;
  return userHasPermission(user.id, permissionKey);
}

export async function can(permissionKey: PermissionKey | string) {
  return hasPermission(permissionKey);
}

export async function requirePermission(permissionKey: PermissionKey | string) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.userRole === "AGENCY_ADMIN") return;
  const allowed = await userHasPermission(user.id, permissionKey);
  if (!allowed) redirect("/agency/unauthorized");
}

export async function requireAnyPermission(permissionKeys: Array<PermissionKey | string>) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.userRole === "AGENCY_ADMIN") return;
  const allowed = await userHasAnyPermission(user.id, permissionKeys);
  if (!allowed) redirect("/agency/unauthorized");
}

export async function requireAllPermissions(permissionKeys: Array<PermissionKey | string>) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const allowed = await userHasAllPermissions(user.id, permissionKeys);
  if (!allowed) redirect("/agency/unauthorized");
}

export async function assertPermission(permissionKey: PermissionKey | string) {
  const allowed = await hasPermission(permissionKey);
  if (!allowed) throw new PermissionDeniedError();
}

export async function assertAnyPermission(permissionKeys: Array<PermissionKey | string>) {
  const user = await getCurrentUser();
  if (!user) throw new PermissionDeniedError();
  if (user.userRole === "AGENCY_ADMIN") return;
  const allowed = await userHasAnyPermission(user.id, permissionKeys);
  if (!allowed) throw new PermissionDeniedError();
}

export async function assertAllPermissions(permissionKeys: Array<PermissionKey | string>) {
  const user = await getCurrentUser();
  if (!user) throw new PermissionDeniedError();
  const allowed = await userHasAllPermissions(user.id, permissionKeys);
  if (!allowed) throw new PermissionDeniedError();
}
