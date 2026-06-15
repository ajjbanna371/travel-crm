"use server";

import { getPermissionsByModule } from "@/features/permissions/permissions.service";
import { requireActionTenant } from "@/lib/tenant-guards";
import { requirePermission } from "@/lib/permissions";

export async function getPermissionMatrixAction() {
  await requireActionTenant();
  await requirePermission("role.view");
  return getPermissionsByModule();
}
