import { mkdir, readFile, stat, unlink, writeFile } from "fs/promises";
import path from "path";
import crypto from "crypto";
import { GetObjectCommand, HeadObjectCommand, DeleteObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl as presign } from "@aws-sdk/s3-request-presigner";
import type { StorageAdapter, UploadResult } from "@/features/files/files.types";

const localRoot = path.join(process.cwd(), "public", "storage");
let adapter: StorageAdapter | null = null;

function provider() {
  return (process.env.STORAGE_PROVIDER || "local").toLowerCase();
}

function bucket() {
  return process.env.STORAGE_BUCKET || "travel-crm";
}

function publicBase() {
  return process.env.STORAGE_PUBLIC_URL || "";
}

function s3Client() {
  return new S3Client({
    region: process.env.STORAGE_REGION || "us-east-1",
    endpoint: process.env.STORAGE_ENDPOINT || undefined,
    forcePathStyle: provider() === "minio" || provider() === "r2" || Boolean(process.env.STORAGE_ENDPOINT),
    credentials:
      process.env.STORAGE_ACCESS_KEY_ID && process.env.STORAGE_SECRET_ACCESS_KEY
        ? { accessKeyId: process.env.STORAGE_ACCESS_KEY_ID, secretAccessKey: process.env.STORAGE_SECRET_ACCESS_KEY }
        : undefined
  });
}

function publicUrl(storageKey: string, bucketName = bucket()) {
  if (publicBase()) return `${publicBase().replace(/\/$/, "")}/${storageKey}`;
  return `/storage/${bucketName}/${storageKey}`;
}

function normalizeStorageKey(storageKey: string) {
  if (storageKey.includes("..") || storageKey.startsWith("/")) throw new Error("Invalid storage key.");
  return storageKey;
}

function localPath(bucketName: string, storageKey: string) {
  const safeKey = normalizeStorageKey(storageKey);
  return path.join(localRoot, bucketName, safeKey);
}

class LocalStorageAdapter implements StorageAdapter {
  async uploadFile(params: { storageKey: string; bucket: string; body: Buffer; contentType: string; metadata?: Record<string, string> }) {
    const target = localPath(params.bucket, params.storageKey);
    await mkdir(path.dirname(target), { recursive: true });
    await writeFile(target, params.body);
    return {
      storageKey: params.storageKey,
      bucket: params.bucket,
      fileUrl: publicUrl(params.storageKey, params.bucket),
      fileName: params.storageKey.split("/").pop() ?? params.storageKey,
      fileType: params.contentType,
      mimeType: params.contentType,
      size: params.body.byteLength,
      visibility: "PRIVATE" as const,
      checksum: crypto.createHash("sha256").update(params.body).digest("hex")
    };
  }
  async deleteFile(storageKey: string, bucketName: string) {
    try {
      await unlink(localPath(bucketName, storageKey));
    } catch {}
  }
  getPublicUrl(storageKey: string, bucketName: string) {
    return publicUrl(storageKey, bucketName);
  }
  async getSignedUrl(storageKey: string, bucketName: string, expiresIn: number) {
    return `${this.getPublicUrl(storageKey, bucketName)}?expiresIn=${expiresIn}`;
  }
  async fileExists(storageKey: string, bucketName: string) {
    try {
      await stat(localPath(bucketName, storageKey));
      return true;
    } catch {
      return false;
    }
  }
}

class S3StorageAdapter implements StorageAdapter {
  private client = s3Client();
  async uploadFile(params: { storageKey: string; bucket: string; body: Buffer; contentType: string; metadata?: Record<string, string> }) {
    await this.client.send(
      new PutObjectCommand({
        Bucket: params.bucket,
        Key: normalizeStorageKey(params.storageKey),
        Body: params.body,
        ContentType: params.contentType,
        Metadata: params.metadata
      })
    );
    return {
      storageKey: params.storageKey,
      bucket: params.bucket,
      fileUrl: this.getPublicUrl(params.storageKey, params.bucket),
      fileName: params.storageKey.split("/").pop() ?? params.storageKey,
      fileType: params.contentType,
      mimeType: params.contentType,
      size: params.body.byteLength,
      visibility: "PRIVATE" as const,
      checksum: crypto.createHash("sha256").update(params.body).digest("hex")
    };
  }
  async deleteFile(storageKey: string, bucketName: string) {
    await this.client.send(new DeleteObjectCommand({ Bucket: bucketName, Key: normalizeStorageKey(storageKey) }));
  }
  getPublicUrl(storageKey: string, bucketName: string) {
    return publicBase() ? `${publicBase().replace(/\/$/, "")}/${storageKey}` : `https://${bucketName}.s3.amazonaws.com/${storageKey}`;
  }
  async getSignedUrl(storageKey: string, bucketName: string, expiresIn: number) {
    return presign(this.client, new GetObjectCommand({ Bucket: bucketName, Key: normalizeStorageKey(storageKey) }), { expiresIn });
  }
  async fileExists(storageKey: string, bucketName: string) {
    try {
      await this.client.send(new HeadObjectCommand({ Bucket: bucketName, Key: normalizeStorageKey(storageKey) }));
      return true;
    } catch {
      return false;
    }
  }
}

class R2StorageAdapter extends S3StorageAdapter {}
class MinioStorageAdapter extends S3StorageAdapter {}

export function getStorageAdapter(): StorageAdapter {
  if (adapter) return adapter;
  const current = provider();
  if (current === "s3") adapter = new S3StorageAdapter();
  else if (current === "r2") adapter = new R2StorageAdapter();
  else if (current === "minio") adapter = new MinioStorageAdapter();
  else adapter = new LocalStorageAdapter();
  return adapter;
}

export function getStorageBucket() {
  return bucket();
}
