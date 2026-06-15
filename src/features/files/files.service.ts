import { and, asc, count, desc, eq, gte, like, isNull, lte, or, sql, sum } from "drizzle-orm";
import { db } from "@/db";
import { fileAssets, users } from "@/db/schema";
import { createAuditLog, FILE_AUDIT_EVENTS } from "@/lib/audit";
import { getStorageAdapter, getStorageBucket } from "@/features/files/files.storage";
import { optimizeImage, getImageMetadata, convertToWebp } from "@/features/files/files.image";
import { getFileUploadConfig, assertEntityOwnership, assertFileOwnership, generateStorageKey, isPublicFileType, normalizeVisibility, sanitizeFileName, validateFileSize, validateFileType } from "@/features/files/files.security";
import type { FileAssetRow, FileContext, FileFilters, FileUploadRequest } from "@/features/files/files.types";
import { getRedisStatus } from "@/lib/redis";
import { createFileUsageTracker } from "@/features/billing/billing.usage";

function baseQuery(context: FileContext) {
  const conditions = [isNull(fileAssets.deletedAt)];
  if (context.userRole !== "SUPER_ADMIN") conditions.push(eq(fileAssets.agencyId, context.agencyId));
  return conditions;
}

export async function listFiles(context: FileContext, filters: FileFilters = {}) {
  const where = [...baseQuery(context)];
  if (filters.agencyId && context.userRole === "SUPER_ADMIN") where.push(eq(fileAssets.agencyId, filters.agencyId));
  if (filters.fileType) where.push(eq(fileAssets.type, filters.fileType));
  if (filters.visibility) where.push(eq(fileAssets.visibility, filters.visibility));
  if (filters.uploadedById) where.push(eq(fileAssets.uploadedById, filters.uploadedById));
  if (filters.relatedEntityType) where.push(eq(fileAssets.relatedEntityType, filters.relatedEntityType));
  if (filters.relatedEntityId) where.push(eq(fileAssets.relatedEntityId, filters.relatedEntityId));
  if (filters.search) where.push(like(fileAssets.fileName, `%${filters.search}%`));
  if (filters.from) where.push(gte(fileAssets.createdAt, filters.from));
  if (filters.to) where.push(lte(fileAssets.createdAt, filters.to));
  return db.select().from(fileAssets).where(and(...where)).orderBy(desc(fileAssets.createdAt)).limit(filters.limit ?? 50);
}

export async function getFileById(context: FileContext, fileId: string) {
  const [file] = await db.select().from(fileAssets).where(and(eq(fileAssets.id, fileId), ...baseQuery(context))).limit(1);
  return file ?? null;
}

export async function verifyFileAccess(context: FileContext, fileId: string) {
  const file = await getFileById(context, fileId);
  if (!file) throw new Error("File not found.");
  return file;
}

export async function uploadFile(context: FileContext, request: FileUploadRequest) {
  const fileType = request.fileType;
  const config = getFileUploadConfig(fileType);
  if (!config) throw new Error("Unsupported file type.");
  validateFileType(request.file, fileType);
  validateFileSize(request.file, fileType);
  const visibility = normalizeVisibility(fileType, request.visibility);
  if (request.relatedEntityType && request.relatedEntityId) await assertEntityOwnership(context, request.relatedEntityType, request.relatedEntityId);
  const usage = await createFileUsageTracker(context);
  if (usage.limitBytes && usage.usedBytes + request.file.size > usage.limitBytes) {
    await createAuditLog({
      agencyId: context.userRole === "SUPER_ADMIN" ? null : context.agencyId,
      userId: context.userId,
      action: FILE_AUDIT_EVENTS.STORAGE_LIMIT_REACHED,
      entityType: "FileAsset",
      newValues: { usedBytes: usage.usedBytes, limitBytes: usage.limitBytes, attemptedSize: request.file.size }
    });
    throw new Error("Storage limit reached.");
  }

  const rawBuffer = Buffer.from(await request.file.arrayBuffer());
  const optimizedBuffer = rawBuffer;
  const imageMeta = request.file.type.startsWith("image/") ? await getImageMetadata(rawBuffer) : { width: null, height: null };
  const body =
    request.file.type.startsWith("image/") && fileType !== "REPORT_EXPORT"
      ? await optimizeImage(optimizedBuffer, { maxWidth: 2400 })
      : rawBuffer;
  const storageKey = generateStorageKey({ agencyId: context.userRole === "SUPER_ADMIN" ? null : context.agencyId, fileType, fileName: request.file.name });
  const bucket = getStorageBucket();
  const adapter = getStorageAdapter();
  const uploaded = await adapter.uploadFile({
    storageKey,
    bucket,
    body,
    contentType: request.file.type,
    metadata: { originalFileName: sanitizeFileName(request.file.name), fileType, relatedEntityType: request.relatedEntityType ?? "", relatedEntityId: request.relatedEntityId ?? "" }
  });
  const [row] = await db
    .insert(fileAssets)
    .values({
      agencyId: context.userRole === "SUPER_ADMIN" ? null : context.agencyId,
      uploadedById: context.userId,
      type: fileType,
      fileName: sanitizeFileName(request.file.name),
      fileUrl: uploaded.fileUrl,
      storageKey: uploaded.storageKey,
      bucket: uploaded.bucket,
      visibility,
      mimeType: request.file.type,
      size: body.byteLength,
      checksum: uploaded.checksum ?? null,
      width: imageMeta.width,
      height: imageMeta.height,
      relatedEntityType: request.relatedEntityType ?? null,
      relatedEntityId: request.relatedEntityId ?? null,
      metadata: { originalFileName: request.file.name, uploadedAt: new Date().toISOString() }
    })
    .returning();
  if (!row) throw new Error("Failed to create file asset.");
  await createAuditLog({
    agencyId: row.agencyId,
    userId: context.userId,
    action: FILE_AUDIT_EVENTS.FILE_UPLOADED,
    entityType: "FileAsset",
    entityId: row.id,
    newValues: { type: row.type, fileName: row.fileName, visibility: row.visibility, relatedEntityType: row.relatedEntityType, relatedEntityId: row.relatedEntityId }
  });
  return row;
}

export async function createFileAsset(context: FileContext, data: Omit<FileAssetRow, "id" | "createdAt" | "updatedAt" | "deletedAt">) {
  const [row] = await db.insert(fileAssets).values({ ...data, agencyId: data.agencyId ?? (context.userRole === "SUPER_ADMIN" ? null : context.agencyId) }).returning();
  if (!row) throw new Error("Failed to create file asset.");
  return row;
}

export async function softDeleteFileAsset(context: FileContext, fileId: string) {
  const file = await assertFileOwnership(context, fileId);
  await db.update(fileAssets).set({ deletedAt: new Date(), updatedAt: new Date() }).where(eq(fileAssets.id, fileId));
  try {
    await getStorageAdapter().deleteFile(file.storageKey, file.bucket);
  } catch {}
  await createAuditLog({
    agencyId: file.agencyId,
    userId: context.userId,
    action: FILE_AUDIT_EVENTS.FILE_DELETED,
    entityType: "FileAsset",
    entityId: file.id,
    oldValues: { fileName: file.fileName, storageKey: file.storageKey, bucket: file.bucket }
  });
  return file;
}

export async function deleteFile(context: FileContext, fileId: string) {
  return softDeleteFileAsset(context, fileId);
}

export async function replaceFile(context: FileContext, fileId: string, request: FileUploadRequest) {
  const old = await assertFileOwnership(context, fileId);
  const uploaded = await uploadFile(context, request);
  await db.update(fileAssets).set({
    type: request.fileType,
    fileName: uploaded.fileName ?? sanitizeFileName(request.file.name),
    fileUrl: uploaded.fileUrl,
    storageKey: uploaded.storageKey,
    bucket: uploaded.bucket,
    visibility: uploaded.visibility ?? normalizeVisibility(request.fileType, request.visibility),
    mimeType: request.file.type,
    size: request.file.size,
    checksum: uploaded.checksum ?? null,
    width: uploaded.width ?? null,
    height: uploaded.height ?? null,
    relatedEntityType: request.relatedEntityType ?? old.relatedEntityType,
    relatedEntityId: request.relatedEntityId ?? old.relatedEntityId,
    metadata: { ...old.metadata, replacedAt: new Date().toISOString() },
    updatedAt: new Date()
  }).where(eq(fileAssets.id, fileId));
  try {
    await getStorageAdapter().deleteFile(old.storageKey, old.bucket);
  } catch {}
  await createAuditLog({
    agencyId: old.agencyId,
    userId: context.userId,
    action: FILE_AUDIT_EVENTS.FILE_REPLACED,
    entityType: "FileAsset",
    entityId: old.id,
    oldValues: { fileName: old.fileName, storageKey: old.storageKey },
    newValues: { fileName: sanitizeFileName(request.file.name), storageKey: uploaded.storageKey }
  });
  return (await getFileById(context, fileId)) ?? old;
}

export async function getSignedFileUrl(context: FileContext, fileId: string, expiresIn = 600) {
  const file = await verifyFileAccess(context, fileId);
  if (file.visibility === "PUBLIC") return file.fileUrl;
  const signed = await getStorageAdapter().getSignedUrl(file.storageKey, file.bucket, Math.min(3600, Math.max(60, expiresIn)));
  await createAuditLog({
    agencyId: file.agencyId,
    userId: context.userId,
    action: FILE_AUDIT_EVENTS.FILE_SIGNED_URL_GENERATED,
    entityType: "FileAsset",
    entityId: file.id,
    newValues: { expiresIn }
  });
  return signed;
}

export async function getFileUsage(context: FileContext, fileId: string) {
  const file = await verifyFileAccess(context, fileId);
  return { size: file.size, visibility: file.visibility, type: file.type };
}

export async function getAgencyStorageUsage(context: FileContext, agencyIdOverride?: string | null) {
  const agencyId = agencyIdOverride ?? (context.userRole === "SUPER_ADMIN" ? context.agencyId ?? undefined : context.agencyId);
  const [usage] = await db.select({ total: sql<number>`coalesce(sum(${fileAssets.size}), 0)`, count: count(fileAssets.id) }).from(fileAssets).where(and(isNull(fileAssets.deletedAt), agencyId ? eq(fileAssets.agencyId, agencyId) : undefined));
  return { usedBytes: Number(usage?.total ?? 0), fileCount: Number(usage?.count ?? 0), usedMb: Number(usage?.total ?? 0) / (1024 * 1024) };
}

export async function getStorageUsageByType(context: FileContext) {
  const where = [...baseQuery(context)];
  const rows = await db
    .select({ type: fileAssets.type, total: sum(fileAssets.size), count: count(fileAssets.id) })
    .from(fileAssets)
    .where(and(...where))
    .groupBy(fileAssets.type)
    .orderBy(asc(fileAssets.type));
  return rows.map((row) => ({ type: row.type, totalBytes: Number(row.total ?? 0), count: Number(row.count ?? 0) }));
}

export async function listFileOwners(context: FileContext) {
  return db.select({ id: users.id, name: users.name, email: users.email }).from(users).where(context.userRole === "SUPER_ADMIN" ? isNull(users.deletedAt) : and(eq(users.agencyId, context.agencyId), isNull(users.deletedAt)));
}
