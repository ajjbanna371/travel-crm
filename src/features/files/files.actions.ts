"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/current-user";
import { requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";
import type { AnyTenantContext, SuperAdminTenantContext } from "@/lib/tenant";
import { deleteFileSchema, fileFiltersSchema, replaceFileSchema, signedUrlSchema, uploadFileSchema } from "@/features/files/files.schema";
import { FILE_PERMISSION_MAP } from "@/features/files/files.constants";
import { deleteFile, getSignedFileUrl, listFiles, replaceFile, uploadFile } from "@/features/files/files.service";

function safeError(error: unknown) {
  if (error && typeof error === "object" && "flatten" in error && typeof error.flatten === "function") {
    return { success: false, error: "Validation failed.", fieldErrors: error.flatten().fieldErrors };
  }
  return { success: false, error: error instanceof Error ? error.message : "Something went wrong." };
}

async function getUploadContext(): Promise<AnyTenantContext> {
  const user = await getCurrentUser();
  if (!user) throw new Error("Unauthorized.");
  if (user.userRole === "SUPER_ADMIN") {
    return { userId: user.id, agencyId: null, userRole: "SUPER_ADMIN", roleId: user.roleId, agencyStatus: null, enabledModules: [] } as SuperAdminTenantContext;
  }
  return await requireTenant();
}

async function requireFilePermission(context: AnyTenantContext, fileType: keyof typeof FILE_PERMISSION_MAP) {
  if (context.userRole === "SUPER_ADMIN") return;
  if (context.userRole === "DRIVER" && fileType === "EXPENSE_PROOF") return;
  const permission = FILE_PERMISSION_MAP[fileType];
  if (permission) await requirePermission(permission);
}

export async function uploadFileAction(formData: FormData) {
  try {
    const context = await getUploadContext();
    const parsed = uploadFileSchema.parse({
      fileType: formData.get("fileType"),
      relatedEntityType: formData.get("relatedEntityType") || undefined,
      relatedEntityId: formData.get("relatedEntityId") || undefined,
      visibility: formData.get("visibility") || undefined
    });
    await requireFilePermission(context, parsed.fileType);
    const file = formData.get("file");
    if (!(file instanceof File) || file.size === 0) throw new Error("Select a file.");
    const row = await uploadFile(context, { file, ...parsed });
    revalidatePath("/agency/files");
    revalidatePath("/super-admin/files");
    return { success: true, message: "File uploaded.", data: { id: row.id } };
  } catch (error) {
    return safeError(error);
  }
}

export async function deleteFileAction(formData: FormData) {
  try {
    const context = await getUploadContext();
    const { fileId } = deleteFileSchema.parse({ fileId: formData.get("fileId") });
    await deleteFile(context, fileId);
    revalidatePath("/agency/files");
    revalidatePath("/super-admin/files");
    return { success: true, message: "File deleted." };
  } catch (error) {
    return safeError(error);
  }
}

export async function replaceFileAction(formData: FormData) {
  try {
    const context = await getUploadContext();
    const parsed = replaceFileSchema.parse({
      fileId: formData.get("fileId"),
      fileType: formData.get("fileType") || undefined,
      relatedEntityType: formData.get("relatedEntityType") || undefined,
      relatedEntityId: formData.get("relatedEntityId") || undefined,
      visibility: formData.get("visibility") || undefined
    });
    if (parsed.fileType) await requireFilePermission(context, parsed.fileType);
    const file = formData.get("file");
    if (!(file instanceof File) || file.size === 0) throw new Error("Select a file.");
    const row = await replaceFile(context, parsed.fileId, { file, fileType: parsed.fileType ?? "OTHER", relatedEntityType: parsed.relatedEntityType, relatedEntityId: parsed.relatedEntityId, visibility: parsed.visibility });
    revalidatePath("/agency/files");
    revalidatePath("/super-admin/files");
    revalidatePath(`/agency/files/${row.id}`);
    return { success: true, message: "File replaced.", data: { id: row.id } };
  } catch (error) {
    return safeError(error);
  }
}

export async function getSignedFileUrlAction(formData: FormData) {
  try {
    const context = await getUploadContext();
    const parsed = signedUrlSchema.parse({ fileId: formData.get("fileId"), expiresIn: formData.get("expiresIn") || undefined });
    const url = await getSignedFileUrl(context, parsed.fileId, parsed.expiresIn);
    return { success: true, data: { url } };
  } catch (error) {
    return safeError(error);
  }
}

export async function listFilesAction(formData: FormData) {
  try {
    const context = await getUploadContext();
    const filters = fileFiltersSchema.parse({
      agencyId: formData.get("agencyId") || undefined,
      fileType: formData.get("fileType") || undefined,
      visibility: formData.get("visibility") || undefined,
      uploadedById: formData.get("uploadedById") || undefined,
      search: formData.get("search") || undefined,
      from: formData.get("from") || undefined,
      to: formData.get("to") || undefined,
      limit: formData.get("limit") || undefined
    });
    const rows = await listFiles(context, filters);
    return { success: true, data: rows };
  } catch (error) {
    return safeError(error);
  }
}
