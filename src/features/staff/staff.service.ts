import { and, eq, like, isNull, ne, or } from "drizzle-orm";
import { db } from "@/db";
import { permissions, rolePermissions, roles, staffProfiles, userPermissions, users } from "@/db/schema";
import { createAuditLog } from "@/lib/audit";
import { hashPassword } from "@/lib/password";
import type { CreateStaffInput, UpdateStaffInput } from "./staff.schema";
import type { StaffContext } from "./staff.types";

const clean = (v?: string | null) => v && v.trim() ? v.trim() : null;

export async function listStaff(context: StaffContext, filters: { search?: string; status?: "active" | "inactive" | "" } = {}) {
  const where = [eq(users.agencyId, context.agencyId), eq(users.userRole, "STAFF"), isNull(users.deletedAt)];
  if (filters.search) where.push(or(like(users.name, `%${filters.search}%`), like(users.email, `%${filters.search}%`), like(users.mobile, `%${filters.search}%`))!);
  if (filters.status) where.push(eq(staffProfiles.status, filters.status));
  return db.select({ id: users.id, name: users.name, email: users.email, mobile: users.mobile, isActive: users.isActive, roleName: roles.name, department: staffProfiles.department, assignedBranch: staffProfiles.assignedBranch, status: staffProfiles.status, createdAt: users.createdAt }).from(users).leftJoin(roles, eq(users.roleId, roles.id)).leftJoin(staffProfiles, eq(staffProfiles.userId, users.id)).where(and(...where)).orderBy(users.createdAt);
}
export async function getStaffById(context: StaffContext, staffUserId: string) {
  const [row] = await db.select({ id: users.id, name: users.name, email: users.email, mobile: users.mobile, roleId: users.roleId, isActive: users.isActive, createdAt: users.createdAt, department: staffProfiles.department, assignedBranch: staffProfiles.assignedBranch, status: staffProfiles.status, roleName: roles.name }).from(users).leftJoin(staffProfiles, eq(staffProfiles.userId, users.id)).leftJoin(roles, eq(users.roleId, roles.id)).where(and(eq(users.id, staffUserId), eq(users.agencyId, context.agencyId), eq(users.userRole, "STAFF"), isNull(users.deletedAt))).limit(1);
  return row ?? null;
}
export async function createStaff(context: StaffContext, data: CreateStaffInput) {
  const [existing] = await db.select({ id: users.id }).from(users).where(eq(users.email, data.email)).limit(1);
  if (existing) throw new Error("Email is already used.");
  return db.transaction(async (tx) => {
    const [user] = await tx.insert(users).values({ agencyId: context.agencyId, name: data.name, email: data.email, mobile: clean(data.mobile), passwordHash: await hashPassword(data.password), userRole: "STAFF", roleId: clean(data.roleId), isActive: data.status === "active" }).returning({ id: users.id, name: users.name, email: users.email });
    await tx.insert(staffProfiles).values({ agencyId: context.agencyId, userId: user.id, department: clean(data.department), assignedBranch: clean(data.assignedBranch), status: data.status });
    return user;
  }).then(async (user) => { await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: "STAFF_CREATED", entityType: "Staff", entityId: user.id, newValues: user }); return user; });
}
export async function updateStaff(context: StaffContext, staffUserId: string, data: UpdateStaffInput) {
  const old = await getStaffById(context, staffUserId); if (!old) throw new Error("Staff not found.");
  const set: Partial<typeof users.$inferInsert> = { name: data.name, email: data.email, mobile: clean(data.mobile), roleId: clean(data.roleId), isActive: data.status ? data.status === "active" : undefined, updatedAt: new Date() };
  if (data.password) set.passwordHash = await hashPassword(data.password);
  await db.update(users).set(set).where(and(eq(users.id, staffUserId), eq(users.agencyId, context.agencyId), eq(users.userRole, "STAFF"), isNull(users.deletedAt)));
  await db.update(staffProfiles).set({ department: clean(data.department), assignedBranch: clean(data.assignedBranch), status: data.status, updatedAt: new Date() }).where(and(eq(staffProfiles.userId, staffUserId), eq(staffProfiles.agencyId, context.agencyId)));
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: "STAFF_UPDATED", entityType: "Staff", entityId: staffUserId, oldValues: old, newValues: data });
}
export async function softDeleteStaff(context: StaffContext, staffUserId: string) {
  if (staffUserId === context.userId) throw new Error("Cannot delete current logged-in user.");
  const old = await getStaffById(context, staffUserId); if (!old) throw new Error("Staff not found.");
  await db.update(users).set({ deletedAt: new Date(), isActive: false, updatedAt: new Date() }).where(and(eq(users.id, staffUserId), eq(users.agencyId, context.agencyId), eq(users.userRole, "STAFF"), ne(users.userRole, "AGENCY_ADMIN")));
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: "STAFF_DELETED", entityType: "Staff", entityId: staffUserId, oldValues: old });
}
export async function assignRoleToStaff(context: StaffContext, staffUserId: string, roleId?: string | null) {
  if (roleId) { const [role] = await db.select({ id: roles.id }).from(roles).where(and(eq(roles.id, roleId), eq(roles.agencyId, context.agencyId))).limit(1); if (!role) throw new Error("Role not found."); }
  await db.update(users).set({ roleId: roleId || null, updatedAt: new Date() }).where(and(eq(users.id, staffUserId), eq(users.agencyId, context.agencyId), eq(users.userRole, "STAFF")));
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: "STAFF_ROLE_ASSIGNED", entityType: "Staff", entityId: staffUserId, newValues: { roleId } });
}
export async function assignDirectPermissionsToStaff(context: StaffContext, staffUserId: string, permissionIds: string[]) {
  const [staff] = await db.select({ id: users.id }).from(users).where(and(eq(users.id, staffUserId), eq(users.agencyId, context.agencyId), eq(users.userRole, "STAFF"))).limit(1); if (!staff) throw new Error("Staff not found.");
  await db.transaction(async (tx) => { await tx.delete(userPermissions).where(eq(userPermissions.userId, staffUserId)); if (permissionIds.length) await tx.insert(userPermissions).values(permissionIds.map((permissionId) => ({ userId: staffUserId, permissionId }))).onConflictDoNothing(); });
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: "STAFF_DIRECT_PERMISSION_UPDATED", entityType: "Staff", entityId: staffUserId, newValues: { permissionIds } });
}
export async function getStaffPermissionSummary(context: StaffContext, staffUserId: string) {
  const staff = await getStaffById(context, staffUserId); if (!staff) throw new Error("Staff not found.");
  const inherited = staff.roleId ? await db.select({ key: permissions.key, label: permissions.label }).from(rolePermissions).innerJoin(permissions, eq(rolePermissions.permissionId, permissions.id)).where(eq(rolePermissions.roleId, staff.roleId)) : [];
  const direct = await db.select({ key: permissions.key, label: permissions.label }).from(userPermissions).innerJoin(permissions, eq(userPermissions.permissionId, permissions.id)).where(eq(userPermissions.userId, staffUserId));
  return { inherited, direct };
}
export async function getRoleOptions(context: StaffContext) { return db.select({ id: roles.id, name: roles.name }).from(roles).where(eq(roles.agencyId, context.agencyId)).orderBy(roles.name); }
