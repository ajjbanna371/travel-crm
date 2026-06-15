import type { InferSelectModel } from "drizzle-orm";
import type { permissions, roles, users } from "@/db/schema";

export type Role = InferSelectModel<typeof roles>;
export type RoleWithPermissionCount = Role & {
  permissionCount: number;
};
export type RolePermission = InferSelectModel<typeof permissions>;
export type StaffUserForRoleAssignment = Pick<InferSelectModel<typeof users>, "id" | "name" | "email" | "roleId" | "userRole">;
