import { and, count, eq, inArray, isNull, ne } from "drizzle-orm";
import { db } from "@/db";
import { permissions, rolePermissions, roles, userPermissions, users } from "@/db/schema";

export async function listRoles(agencyId: string) {
  const rows = await db
    .select({
      id: roles.id,
      agencyId: roles.agencyId,
      name: roles.name,
      description: roles.description,
      isSystem: roles.isSystem,
      createdAt: roles.createdAt,
      updatedAt: roles.updatedAt,
      permissionCount: count(rolePermissions.id)
    })
    .from(roles)
    .leftJoin(rolePermissions, eq(rolePermissions.roleId, roles.id))
    .where(eq(roles.agencyId, agencyId))
    .groupBy(roles.id)
    .orderBy(roles.isSystem, roles.name);

  return rows.map((row) => ({ ...row, permissionCount: Number(row.permissionCount) }));
}

export async function getRoleById(agencyId: string, roleId: string) {
  const [role] = await db.select().from(roles).where(and(eq(roles.agencyId, agencyId), eq(roles.id, roleId))).limit(1);
  return role ?? null;
}

export async function createRole(agencyId: string, data: { name: string; description?: string | null }) {
  const [role] = await db
    .insert(roles)
    .values({ agencyId, name: data.name, description: data.description ?? null, isSystem: false })
    .returning();
  return role;
}

export async function updateRole(agencyId: string, roleId: string, data: { name: string; description?: string | null }) {
  const [role] = await db
    .update(roles)
    .set({ name: data.name, description: data.description ?? null, updatedAt: new Date() })
    .where(and(eq(roles.agencyId, agencyId), eq(roles.id, roleId)))
    .returning();
  return role ?? null;
}

export async function deleteRole(agencyId: string, roleId: string) {
  const role = await getRoleById(agencyId, roleId);
  if (!role) throw new Error("Role not found.");
  if (role.isSystem) throw new Error("System roles cannot be deleted.");

  await db.delete(roles).where(and(eq(roles.agencyId, agencyId), eq(roles.id, roleId), eq(roles.isSystem, false)));
}

export async function assignPermissionsToRole(agencyId: string, roleId: string, permissionIds: string[]) {
  const role = await getRoleById(agencyId, roleId);
  if (!role) throw new Error("Role not found.");

  await db.transaction(async (tx) => {
    await tx.delete(rolePermissions).where(eq(rolePermissions.roleId, roleId));
    if (permissionIds.length > 0) {
      await tx
        .insert(rolePermissions)
        .values(permissionIds.map((permissionId) => ({ roleId, permissionId })))
        .onConflictDoNothing();
    }
  });
}

export async function getRolePermissions(roleId: string) {
  return db
    .select({ permission: permissions })
    .from(rolePermissions)
    .innerJoin(permissions, eq(rolePermissions.permissionId, permissions.id))
    .where(eq(rolePermissions.roleId, roleId))
    .then((rows) => rows.map((row) => row.permission));
}

export async function assignRoleToUser(agencyId: string, userId: string, roleId: string) {
  const [role] = await db.select({ id: roles.id }).from(roles).where(and(eq(roles.agencyId, agencyId), eq(roles.id, roleId))).limit(1);
  if (!role) throw new Error("Role not found.");

  const [user] = await db
    .update(users)
    .set({ roleId, updatedAt: new Date() })
    .where(and(eq(users.agencyId, agencyId), eq(users.id, userId), isNull(users.deletedAt), ne(users.userRole, "AGENCY_ADMIN")))
    .returning();

  if (!user) throw new Error("User not found.");
  return user;
}

export async function removeRoleFromUser(agencyId: string, userId: string) {
  await db.update(users).set({ roleId: null, updatedAt: new Date() }).where(and(eq(users.agencyId, agencyId), eq(users.id, userId), isNull(users.deletedAt), ne(users.userRole, "AGENCY_ADMIN")));
}

export async function assignDirectPermissionsToUser(agencyId: string, userId: string, permissionIds: string[]) {
  const [user] = await db.select({ id: users.id }).from(users).where(and(eq(users.agencyId, agencyId), eq(users.id, userId), isNull(users.deletedAt))).limit(1);
  if (!user) throw new Error("User not found.");

  await db.transaction(async (tx) => {
    await tx.delete(userPermissions).where(eq(userPermissions.userId, userId));
    if (permissionIds.length > 0) {
      await tx
        .insert(userPermissions)
        .values(permissionIds.map((permissionId) => ({ userId, permissionId })))
        .onConflictDoNothing();
    }
  });
}

export async function removeDirectPermissionFromUser(agencyId: string, userId: string, permissionId: string) {
  const [user] = await db.select({ id: users.id }).from(users).where(and(eq(users.agencyId, agencyId), eq(users.id, userId), isNull(users.deletedAt))).limit(1);
  if (!user) throw new Error("User not found.");
  await db.delete(userPermissions).where(and(eq(userPermissions.userId, userId), eq(userPermissions.permissionId, permissionId)));
}

export async function listStaffUsersForRoleAssignment(agencyId: string) {
  return db
    .select({ id: users.id, name: users.name, email: users.email, roleId: users.roleId, userRole: users.userRole })
    .from(users)
    .where(and(eq(users.agencyId, agencyId), isNull(users.deletedAt), inArray(users.userRole, ["STAFF", "DRIVER"])));
}

export async function getDirectUserPermissions(userId: string) {
  return db
    .select({ permission: permissions })
    .from(userPermissions)
    .innerJoin(permissions, eq(userPermissions.permissionId, permissions.id))
    .where(eq(userPermissions.userId, userId))
    .then((rows) => rows.map((row) => row.permission));
}
