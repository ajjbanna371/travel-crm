import crypto from "crypto";
import { getStorageAdapter } from "@/features/files/files.storage";
import { FILE_UPLOAD_CONFIG } from "@/features/files/files.constants";
import { convertToWebp } from "@/features/files/files.image";
import { generateStorageKey, sanitizeFileName, validateFileSize, validateFileType } from "@/features/files/files.security";
import type { FileAssetType } from "@/features/files/files.types";

type UploadOptions = {
  folder?: string;
  fileName?: string;
  fileType?: FileAssetType;
};

function sanitizeFolder(folder: string) {
  return folder
    .split("/")
    .map((part) => sanitizeFileName(part))
    .filter(Boolean)
    .join("/");
}

function webpFileName(fileName: string) {
  const safeName = sanitizeFileName(fileName);
  const base = safeName.includes(".") ? safeName.slice(0, safeName.lastIndexOf(".")) : safeName;
  return `${base || "image"}.webp`;
}

export async function uploadFile(file: File, options: UploadOptions = {}) {
  const isImage = file.type.startsWith("image/");
  const fileType: FileAssetType = options.fileType ?? (isImage ? "PACKAGE_IMAGE" : "OTHER");
  validateFileType(file, fileType);
  validateFileSize(file, fileType);
  const buffer = Buffer.from(await file.arrayBuffer());
  const body = isImage ? await convertToWebp(buffer) : buffer;
  const fileName = isImage ? webpFileName(options.fileName ?? file.name) : sanitizeFileName(options.fileName ?? file.name);
  const folder = options.folder ? sanitizeFolder(options.folder) : "";
  const storageKey = folder ? `${folder}/${crypto.randomUUID()}-${fileName}` : generateStorageKey({ agencyId: null, fileType, fileName });
  const storageAdapter = getStorageAdapter();
  return storageAdapter.uploadFile({
    storageKey,
    bucket: process.env.STORAGE_BUCKET || "travel-crm",
    body,
    contentType: isImage ? "image/webp" : file.type || "application/octet-stream",
    metadata: { fileName, originalFileName: sanitizeFileName(options.fileName ?? file.name), fileType }
  });
}

export async function deleteFile(fileUrl: string) {
  // Legacy compatibility no longer has enough context to delete storage keys directly.
  // Centralized file assets should call the file service instead.
  void fileUrl;
}

export function validateImageFile(file: File, fileType: Extract<FileAssetType, "PACKAGE_IMAGE" | "PACKAGE_BANNER" | "PUBLIC_SITE_IMAGE" | "AGENCY_LOGO" | "STAFF_AVATAR" | "DRIVER_AVATAR"> = "PACKAGE_IMAGE") {
  validateFileType(file, fileType);
  validateFileSize(file, fileType);
}

export function itineraryUploadFolder(packageId: string, dayId: string, block: "activity" | "stay" | "day") {
  return `packages/${packageId}/itinerary/${dayId}/${block}`;
}
