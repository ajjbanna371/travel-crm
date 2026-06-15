"use server";

import { revalidatePath } from "next/cache";
import { requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";
import { deleteGalleryPhoto, listGalleryPhotos, uploadGalleryPhotos } from "./gallery.service";

function safeError(error: unknown) {
  if (error && typeof error === "object" && "flatten" in error && typeof error.flatten === "function") {
    return { success: false, error: "Validation failed.", fieldErrors: error.flatten().fieldErrors };
  }
  return { success: false, error: error instanceof Error ? error.message : "Something went wrong." };
}

async function context() {
  const tenant = await requireTenant();
  await requirePermission("gallery.view");
  return tenant;
}

function revalidate() {
  revalidatePath("/agency/gallery");
  revalidatePath("/agency/files");
  revalidatePath("/agency/dashboard");
}

export async function uploadGalleryPhotosAction(formData: FormData) {
  try {
    const ctx = await context();
    await requirePermission("gallery.create");
    const files = formData.getAll("files").filter((file): file is File => file instanceof File && file.size > 0);
    const rows = await uploadGalleryPhotos(ctx, files);
    revalidate();
    return { success: true, message: `${rows.length} gallery photo(s) uploaded.`, data: { count: rows.length } };
  } catch (error) {
    return safeError(error);
  }
}

export async function deleteGalleryPhotoAction(formData: FormData) {
  try {
    const ctx = await context();
    await requirePermission("gallery.delete");
    const fileId = String(formData.get("fileId") ?? "");
    if (!fileId) throw new Error("Gallery photo not found.");
    await deleteGalleryPhoto(ctx, fileId);
    revalidate();
    return { success: true, message: "Gallery photo deleted." };
  } catch (error) {
    return safeError(error);
  }
}

export async function listGalleryPhotosAction() {
  try {
    const ctx = await context();
    const rows = await listGalleryPhotos(ctx);
    return { success: true, data: rows };
  } catch (error) {
    return safeError(error);
  }
}
