import { and, desc, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { fileAssets } from "@/db/schema";
import { uploadFile, validateImageFile } from "@/lib/storage";
import type { TenantContext } from "@/lib/tenant";
import { deleteFile } from "@/features/files/files.service";

const GALLERY_ENTITY_TYPE = "Gallery";

export async function listGalleryPhotos(context: TenantContext) {
  return db
    .select()
    .from(fileAssets)
    .where(
      and(
        isNull(fileAssets.deletedAt),
        eq(fileAssets.agencyId, context.agencyId),
        eq(fileAssets.relatedEntityType, GALLERY_ENTITY_TYPE)
      )
    )
    .orderBy(desc(fileAssets.createdAt));
}

export async function uploadGalleryPhotos(context: TenantContext, files: File[]) {
  if (!files.length) throw new Error("Choose at least one image.");
  const rows = [];
  for (const file of files) {
    validateImageFile(file, "PUBLIC_SITE_IMAGE");
    const uploaded = await uploadFile(file, {
      folder: `agencies/${context.agencyId}/gallery`,
      fileType: "PUBLIC_SITE_IMAGE",
    });
    const [row] = await db
      .insert(fileAssets)
      .values({
        agencyId: context.agencyId,
        uploadedById: context.userId,
        type: "PUBLIC_SITE_IMAGE",
        fileName: file.name,
        fileUrl: uploaded.fileUrl,
        storageKey: uploaded.storageKey,
        bucket: uploaded.bucket,
        visibility: "PUBLIC",
        mimeType: uploaded.mimeType,
        size: uploaded.size,
        checksum: uploaded.checksum ?? null,
        width: uploaded.width ?? null,
        height: uploaded.height ?? null,
        relatedEntityType: GALLERY_ENTITY_TYPE,
        relatedEntityId: null,
        metadata: { source: "gallery" }
      })
      .returning();
    if (row) rows.push(row);
  }
  return rows;
}

export async function deleteGalleryPhoto(context: TenantContext, fileId: string) {
  const [file] = await db.select().from(fileAssets).where(and(eq(fileAssets.id, fileId), eq(fileAssets.agencyId, context.agencyId), eq(fileAssets.relatedEntityType, GALLERY_ENTITY_TYPE), isNull(fileAssets.deletedAt))).limit(1);
  if (!file) throw new Error("Gallery photo not found.");
  await deleteFile(context, fileId);
  return file;
}
