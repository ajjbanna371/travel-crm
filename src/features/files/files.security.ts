import crypto from "crypto";
import { and, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { bookings, customers, drivers, fileAssets, itineraries, leads, packages, vehicleDocuments, vehicles, driverExpenses } from "@/db/schema";
import { FILE_ASSET_TYPES, FILE_UPLOAD_CONFIG, ALLOWED_EXECUTABLE_MIME_TYPES } from "@/features/files/files.constants";
import type { FileAssetType, FileContext, FileVisibility } from "@/features/files/files.types";
import { assertTenantAccess } from "@/lib/tenant";

export function getFileUploadConfig(fileType: FileAssetType) {
  return FILE_UPLOAD_CONFIG[fileType];
}

export function isPublicFileType(fileType: FileAssetType) {
  return FILE_UPLOAD_CONFIG[fileType].visibility === "PUBLIC";
}

export function sanitizeFileName(fileName: string) {
  const base = fileName.normalize("NFKD").replace(/[^\w.\-]+/g, "-").replace(/-+/g, "-").replace(/^-+|-+$/g, "");
  return base || "file";
}

export function validateMimeType(file: File, allowedTypes: readonly string[]) {
  if (!allowedTypes.includes(file.type)) throw new Error("Unsupported file type.");
  if (ALLOWED_EXECUTABLE_MIME_TYPES.includes(file.type as (typeof ALLOWED_EXECUTABLE_MIME_TYPES)[number])) {
    throw new Error("Executable files are not allowed.");
  }
  if (file.type === "text/html" || file.type === "image/svg+xml") throw new Error("HTML and SVG files are not allowed.");
}

export function validateFileType(file: File, fileType: FileAssetType) {
  validateMimeType(file, FILE_UPLOAD_CONFIG[fileType].allowedTypes);
}

export function validateFileSize(file: File, fileType: FileAssetType) {
  if (file.size > FILE_UPLOAD_CONFIG[fileType].maxSize) throw new Error("File size exceeds the allowed limit.");
}

export function generateStorageKey(input: { agencyId?: string | null; fileType: FileAssetType; fileName: string }) {
  const safeName = sanitizeFileName(input.fileName);
  const extension = safeName.includes(".") ? safeName.split(".").pop()?.toLowerCase() : "";
  const folder = input.agencyId ? `agencies/${input.agencyId}` : "global";
  const random = crypto.randomUUID();
  const ext = extension ? `.${extension}` : "";
  return `${folder}/${input.fileType.toLowerCase()}/${random}${ext}`;
}

export async function assertFileOwnership(context: FileContext, fileId: string) {
  const where =
    context.userRole === "SUPER_ADMIN"
      ? and(eq(fileAssets.id, fileId), isNull(fileAssets.deletedAt))
      : and(eq(fileAssets.id, fileId), eq(fileAssets.agencyId, context.agencyId), isNull(fileAssets.deletedAt));
  const [file] = await db.select().from(fileAssets).where(where).limit(1);
  if (!file) throw new Error("File not found.");
  return file;
}

export async function assertEntityOwnership(context: FileContext, entityType: string, entityId: string) {
  switch (entityType) {
    case "Package": {
      const where =
        context.userRole === "SUPER_ADMIN"
          ? and(eq(packages.id, entityId), isNull(packages.deletedAt))
          : and(eq(packages.id, entityId), eq(packages.agencyId, context.agencyId), isNull(packages.deletedAt));
      const [row] = await db.select({ id: packages.id, agencyId: packages.agencyId }).from(packages).where(where).limit(1);
      if (!row) throw new Error("Package not found.");
      return row;
    }
    case "Customer": {
      const where =
        context.userRole === "SUPER_ADMIN"
          ? and(eq(customers.id, entityId), isNull(customers.deletedAt))
          : and(eq(customers.id, entityId), eq(customers.agencyId, context.agencyId), isNull(customers.deletedAt));
      const [row] = await db.select({ id: customers.id, agencyId: customers.agencyId }).from(customers).where(where).limit(1);
      if (!row) throw new Error("Customer not found.");
      return row;
    }
    case "Driver": {
      const where =
        context.userRole === "SUPER_ADMIN"
          ? and(eq(drivers.id, entityId), isNull(drivers.deletedAt))
          : and(eq(drivers.id, entityId), eq(drivers.agencyId, context.agencyId), isNull(drivers.deletedAt));
      const [row] = await db.select({ id: drivers.id, agencyId: drivers.agencyId }).from(drivers).where(where).limit(1);
      if (!row) throw new Error("Driver not found.");
      return row;
    }
    case "Vehicle": {
      const where =
        context.userRole === "SUPER_ADMIN"
          ? and(eq(vehicles.id, entityId), isNull(vehicles.deletedAt))
          : and(eq(vehicles.id, entityId), eq(vehicles.agencyId, context.agencyId), isNull(vehicles.deletedAt));
      const [row] = await db.select({ id: vehicles.id, agencyId: vehicles.agencyId }).from(vehicles).where(where).limit(1);
      if (!row) throw new Error("Vehicle not found.");
      return row;
    }
    case "Booking": {
      const where =
        context.userRole === "SUPER_ADMIN"
          ? and(eq(bookings.id, entityId), isNull(bookings.deletedAt))
          : and(eq(bookings.id, entityId), eq(bookings.agencyId, context.agencyId), isNull(bookings.deletedAt));
      const [row] = await db.select({ id: bookings.id, agencyId: bookings.agencyId }).from(bookings).where(where).limit(1);
      if (!row) throw new Error("Booking not found.");
      return row;
    }
    case "Lead": {
      const where =
        context.userRole === "SUPER_ADMIN"
          ? and(eq(leads.id, entityId), isNull(leads.deletedAt))
          : and(eq(leads.id, entityId), eq(leads.agencyId, context.agencyId), isNull(leads.deletedAt));
      const [row] = await db.select({ id: leads.id, agencyId: leads.agencyId }).from(leads).where(where).limit(1);
      if (!row) throw new Error("Lead not found.");
      return row;
    }
    case "Itinerary": {
      const where = context.userRole === "SUPER_ADMIN" ? eq(itineraries.id, entityId) : and(eq(itineraries.id, entityId), eq(itineraries.agencyId, context.agencyId));
      const [row] = await db.select({ id: itineraries.id, agencyId: itineraries.agencyId }).from(itineraries).where(where).limit(1);
      if (!row) throw new Error("Itinerary not found.");
      return row;
    }
    case "Expense": {
      const where = context.userRole === "SUPER_ADMIN" ? eq(driverExpenses.id, entityId) : and(eq(driverExpenses.id, entityId), eq(driverExpenses.agencyId, context.agencyId));
      const [row] = await db.select({ id: driverExpenses.id, agencyId: driverExpenses.agencyId }).from(driverExpenses).where(where).limit(1);
      if (!row) throw new Error("Expense not found.");
      return row;
    }
    default:
      throw new Error("Unsupported related entity.");
  }
}

export function normalizeVisibility(fileType: FileAssetType, requested?: FileVisibility) {
  return requested ?? FILE_UPLOAD_CONFIG[fileType].visibility;
}
