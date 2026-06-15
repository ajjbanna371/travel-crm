"use server";

import { revalidatePath } from "next/cache";
import { createAuditLog } from "@/lib/audit";
import { assertPermission, PermissionDeniedError } from "@/lib/permissions";
import { requireActionTenant } from "@/lib/tenant-guards";
import {
  assignDirectPermissionsSchema,
  assignRolePermissionsSchema,
  assignUserRoleSchema,
  createRoleSchema,
  removeDirectPermissionSchema,
  updateRoleSchema
} from "@/features/roles/roles.schema";
import {
  assignDirectPermissionsToUser,
  assignPermissionsToRole,
  assignRoleToUser,
  createRole,
  deleteRole,
  removeDirectPermissionFromUser,
  updateRole
} from "@/features/roles/roles.service";

type ActionResult = { success: true; message?: string } | { success: false; error: string };

export async function createRoleAction(input: unknown): Promise<ActionResult> {
  return roleAction("role.create", async (tenant) => {
    const data = createRoleSchema.parse(input);
    const role = await createRole(tenant.agencyId, data);
    if (data.permissionIds.length) await assignPermissionsToRole(tenant.agencyId, role.id, data.permissionIds);
    await audit(tenant, "role.create", role.id, null, data);
    revalidateRoles();
    return { success: true, message: "Role created." };
  });
}

export async function updateRoleAction(input: unknown): Promise<ActionResult> {
  return roleAction("role.update", async (tenant) => {
    const data = updateRoleSchema.parse(input);
    await updateRole(tenant.agencyId, data.roleId, data);
    await audit(tenant, "role.update", data.roleId, null, data);
    revalidateRoles();
    return { success: true, message: "Role updated." };
  });
}

export async function deleteRoleAction(roleId: string): Promise<ActionResult> {
  return roleAction("role.delete", async (tenant) => {
    await deleteRole(tenant.agencyId, roleId);
    await audit(tenant, "role.delete", roleId);
    revalidateRoles();
    return { success: true, message: "Role deleted." };
  });
}

export async function assignPermissionsToRoleAction(input: unknown): Promise<ActionResult> {
  return roleAction("role.assign_permission", async (tenant) => {
    const data = assignRolePermissionsSchema.parse(input);
    await assignPermissionsToRole(tenant.agencyId, data.roleId, data.permissionIds);
    await audit(tenant, "role.assign_permission", data.roleId, null, { permissionIds: data.permissionIds });
    revalidateRoles();
    return { success: true, message: "Permissions updated." };
  });
}

export async function assignRoleToUserAction(input: unknown): Promise<ActionResult> {
  return roleAction("staff.assign_role", async (tenant) => {
    const data = assignUserRoleSchema.parse(input);
    await assignRoleToUser(tenant.agencyId, data.userId, data.roleId);
    await audit(tenant, "staff.assign_role", data.userId, null, { roleId: data.roleId });
    revalidateRoles();
    return { success: true, message: "Role assigned." };
  });
}

export async function assignDirectPermissionsToUserAction(input: unknown): Promise<ActionResult> {
  return roleAction("role.assign_permission", async (tenant) => {
    const data = assignDirectPermissionsSchema.parse(input);
    await assignDirectPermissionsToUser(tenant.agencyId, data.userId, data.permissionIds);
    await audit(tenant, "user.assign_direct_permissions", data.userId, null, { permissionIds: data.permissionIds });
    revalidateRoles();
    return { success: true, message: "Direct permissions updated." };
  });
}

export async function removeDirectPermissionFromUserAction(input: unknown): Promise<ActionResult> {
  return roleAction("role.assign_permission", async (tenant) => {
    const data = removeDirectPermissionSchema.parse(input);
    await removeDirectPermissionFromUser(tenant.agencyId, data.userId, data.permissionId);
    await audit(tenant, "user.remove_direct_permission", data.userId, { permissionId: data.permissionId }, null);
    revalidateRoles();
    return { success: true, message: "Direct permission removed." };
  });
}

async function roleAction(permissionKey: string, handler: (tenant: Awaited<ReturnType<typeof requireActionTenant>>) => Promise<ActionResult>): Promise<ActionResult> {
  try {
    const tenant = await requireActionTenant();
    await assertPermission(permissionKey);
    return handler(tenant);
  } catch (error) {
    if (error instanceof PermissionDeniedError) return { success: false, error: "You do not have permission to perform this action." };
    if (error instanceof Error) return { success: false, error: error.message };
    return { success: false, error: "Something went wrong." };
  }
}

async function audit(tenant: Awaited<ReturnType<typeof requireActionTenant>>, action: string, entityId?: string | null, oldValues?: Record<string, unknown> | null, newValues?: Record<string, unknown> | null) {
  await createAuditLog({
    agencyId: tenant.agencyId,
    userId: tenant.userId,
    action,
    entityType: "Role",
    entityId,
    oldValues,
    newValues
  });
}

function revalidateRoles() {
  revalidatePath("/agency/settings/roles");
  revalidatePath("/agency/settings/permissions");
}
