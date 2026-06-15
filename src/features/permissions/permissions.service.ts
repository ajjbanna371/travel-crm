import { and, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { permissions, rolePermissions, userPermissions, users } from "@/db/schema";
import type { PermissionKey } from "@/features/permissions/permissions.constants";
import type { PermissionGroup } from "@/features/permissions/permissions.types";

export async function getAllPermissions() {
  return db.select().from(permissions).orderBy(permissions.module, permissions.key);
}

export async function getPermissionsByModule(): Promise<PermissionGroup[]> {
  const all = await getAllPermissions();
  const grouped = new Map<string, typeof all>();
  for (const permission of all) {
    grouped.set(permission.module, [...(grouped.get(permission.module) ?? []), permission]);
  }
  return Array.from(grouped, ([module, modulePermissions]) => ({ module, permissions: modulePermissions }));
}

export async function getUserPermissionKeys(userId: string): Promise<string[]> {
  const [user] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  if (!user || !user.isActive || user.deletedAt) return [];
  if (user.userRole === "SUPER_ADMIN" || user.userRole === "AGENCY_ADMIN") return ["*"];
  if (user.userRole === "DRIVER") return [];

  const roleRows = user.roleId
    ? await db
        .select({ key: permissions.key })
        .from(rolePermissions)
        .innerJoin(permissions, eq(rolePermissions.permissionId, permissions.id))
        .where(eq(rolePermissions.roleId, user.roleId))
    : [];

  const directRows = await db
    .select({ key: permissions.key })
    .from(userPermissions)
    .innerJoin(permissions, eq(userPermissions.permissionId, permissions.id))
    .where(eq(userPermissions.userId, userId));

  return Array.from(new Set([...roleRows.map((row) => row.key), ...directRows.map((row) => row.key)]));
}

export async function userHasPermission(userId: string, permissionKey: PermissionKey | string) {
  const keys = await getUserPermissionKeys(userId);
  return keys.includes("*") || keys.includes(permissionKey);
}

export async function userHasAnyPermission(userId: string, permissionKeys: Array<PermissionKey | string>) {
  const keys = await getUserPermissionKeys(userId);
  return keys.includes("*") || permissionKeys.some((key) => keys.includes(key));
}

export async function userHasAllPermissions(userId: string, permissionKeys: Array<PermissionKey | string>) {
  const keys = await getUserPermissionKeys(userId);
  return keys.includes("*") || permissionKeys.every((key) => keys.includes(key));
}

export async function getPermissionIdsByKeys(keys: string[]) {
  if (keys.length === 0) return [];
  return db.select({ id: permissions.id, key: permissions.key }).from(permissions).where(inArray(permissions.key, keys));
}

export async function userHasPermissionInAgency(userId: string, agencyId: string, permissionKey: string) {
  const [user] = await db.select({ id: users.id }).from(users).where(and(eq(users.id, userId), eq(users.agencyId, agencyId))).limit(1);
  if (!user) return false;
  return userHasPermission(userId, permissionKey);
}
