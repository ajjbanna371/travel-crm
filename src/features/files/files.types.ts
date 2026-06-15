import type { AnyTenantContext } from "@/lib/tenant";
import type { FILE_ASSET_TYPES, FILE_VISIBILITIES } from "@/features/files/files.constants";

export type FileAssetType = (typeof FILE_ASSET_TYPES)[number];
export type FileVisibility = (typeof FILE_VISIBILITIES)[number];
export type FileContext = AnyTenantContext;

export type FileAssetRow = {
  id: string;
  agencyId: string | null;
  uploadedById: string | null;
  type: FileAssetType;
  fileName: string;
  fileUrl: string;
  storageKey: string;
  bucket: string;
  visibility: FileVisibility;
  mimeType: string;
  size: number;
  checksum: string | null;
  width: number | null;
  height: number | null;
  relatedEntityType: string | null;
  relatedEntityId: string | null;
  metadata: Record<string, unknown>;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
};

export type FileUploadRequest = {
  file: File;
  fileType: FileAssetType;
  relatedEntityType?: string | null;
  relatedEntityId?: string | null;
  visibility?: FileVisibility;
};

export type FileFilters = {
  agencyId?: string;
  fileType?: FileAssetType;
  visibility?: FileVisibility;
  uploadedById?: string;
  relatedEntityType?: string;
  relatedEntityId?: string;
  search?: string;
  from?: Date;
  to?: Date;
  limit?: number;
};

export type UploadResult = {
  storageKey: string;
  bucket: string;
  fileUrl: string;
  fileName: string;
  fileType: string;
  mimeType: string;
  size: number;
  visibility?: FileVisibility;
  checksum?: string | null;
  width?: number | null;
  height?: number | null;
};

export interface StorageAdapter {
  uploadFile(params: {
    storageKey: string;
    bucket: string;
    body: Buffer;
    contentType: string;
    metadata?: Record<string, string>;
  }): Promise<UploadResult>;
  deleteFile(storageKey: string, bucket: string): Promise<void>;
  getPublicUrl(storageKey: string, bucket: string): string;
  getSignedUrl(storageKey: string, bucket: string, expiresIn: number): Promise<string>;
  fileExists(storageKey: string, bucket: string): Promise<boolean>;
}
