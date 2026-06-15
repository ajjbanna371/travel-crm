import { z } from "zod";

export const createRoleSchema = z.object({
  name: z.string().trim().min(2, "Role name is required").max(80, "Role name must be 80 characters or less"),
  description: z.string().trim().max(500, "Description must be 500 characters or less").optional(),
  permissionIds: z.array(z.string().uuid()).default([])
});

export const updateRoleSchema = z.object({
  roleId: z.string().uuid(),
  name: z.string().trim().min(2, "Role name is required").max(80, "Role name must be 80 characters or less"),
  description: z.string().trim().max(500, "Description must be 500 characters or less").optional()
});

export const assignRolePermissionsSchema = z.object({
  roleId: z.string().uuid(),
  permissionIds: z.array(z.string().uuid())
});

export const assignUserRoleSchema = z.object({
  userId: z.string().uuid(),
  roleId: z.string().uuid()
});

export const assignDirectPermissionsSchema = z.object({
  userId: z.string().uuid(),
  permissionIds: z.array(z.string().uuid())
});

export const removeDirectPermissionSchema = z.object({
  userId: z.string().uuid(),
  permissionId: z.string().uuid()
});

export type CreateRoleInput = z.infer<typeof createRoleSchema>;
export type UpdateRoleInput = z.infer<typeof updateRoleSchema>;
export type AssignRolePermissionsInput = z.infer<typeof assignRolePermissionsSchema>;
export type AssignUserRoleInput = z.infer<typeof assignUserRoleSchema>;
export type AssignDirectPermissionsInput = z.infer<typeof assignDirectPermissionsSchema>;
