"use server";

import { revalidatePath } from "next/cache";
import { requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";
import { getUserPermissionKeys } from "@/features/permissions/permissions.service";
import {
  createPackageSchema,
  deletePackageImageSchema,
  deletePackageSchema,
  exportPackagesSchema,
  packagePdfSchema,
  packageGalleryUploadSchema,
  packageGalleryUrlSchema,
  packageImageReorderSchema,
  packageStatusUpdateSchema,
  updatePackageSchema
} from "./packages.schema";
import {
  addPackageGalleryImages,
  addPackageGalleryImageUrls,
  archivePackage,
  createPackage,
  deletePackageImage,
  exportPackages,
  exportPackagePdf,
  publishPackage,
  reorderPackageImages,
  softDeletePackage,
  unpublishPackage,
  updatePackage,
  uploadPackageBanner
} from "./packages.service";
import type { PackageActionResult, PackageContext } from "./packages.types";

async function context(permission: string): Promise<PackageContext> {
  const tenant = await requireTenant();
  await requirePermission(permission);
  return { agencyId: tenant.agencyId, userId: tenant.userId, userRole: tenant.userRole, permissions: await getUserPermissionKeys(tenant.userId) };
}

function values(formData: FormData, keys: string[]) {
  return Object.fromEntries(keys.map((key) => [key, formData.get(key) || undefined]));
}

function safeError<T = unknown>(error: unknown): PackageActionResult<T> {
  if (error && typeof error === "object" && "flatten" in error && typeof error.flatten === "function") {
    return { success: false, error: "Validation failed.", fieldErrors: error.flatten().fieldErrors };
  }
  return { success: false, error: error instanceof Error ? error.message : "Something went wrong." };
}

function revalidate(packageId?: string) {
  revalidatePath("/agency/packages");
  revalidatePath("/agency/dashboard");
  if (packageId) {
    revalidatePath(`/agency/packages/${packageId}`);
    revalidatePath(`/agency/packages/${packageId}/edit`);
    revalidatePath(`/agency/packages/${packageId}/builder`);
    revalidatePath(`/agency/packages/${packageId}/pricing`);
    revalidatePath(`/agency/packages/${packageId}/pdf`);
    revalidatePath(`/agency/packages/${packageId}/preview`);
  }
}

const packageKeys = ["title", "slug", "destination", "startLocation", "endLocation", "category", "duration", "days", "nights", "startingPrice", "finalPrice", "discount", "bannerImageUrl", "shortDescription", "fullDescription", "inclusions", "exclusions", "termsAndConditions", "cancellationPolicy", "availableDates", "status", "isFeatured"];

export async function createPackageAction(formData: FormData): Promise<PackageActionResult<{ id: string }>> {
  try {
    const ctx = await context("package.create");
    const parsed = createPackageSchema.parse(values(formData, packageKeys));
    const pkg = await createPackage(ctx, parsed);
    revalidate(pkg.id);
    return { success: true, message: "Package created.", data: { id: pkg.id } };
  } catch (error) {
    return safeError(error);
  }
}

export async function updatePackageAction(formData: FormData): Promise<PackageActionResult<{ id: string }>> {
  try {
    const ctx = await context("package.update");
    const parsed = updatePackageSchema.parse({ id: formData.get("id"), ...values(formData, packageKeys) });
    await updatePackage(ctx, parsed.id, parsed);
    revalidate(parsed.id);
    return { success: true, message: "Package updated.", data: { id: parsed.id } };
  } catch (error) {
    return safeError(error);
  }
}

export async function deletePackageAction(formData: FormData): Promise<PackageActionResult> {
  try {
    const ctx = await context("package.delete");
    const parsed = deletePackageSchema.parse({ id: formData.get("id") });
    await softDeletePackage(ctx, parsed.id);
    revalidate(parsed.id);
    return { success: true, message: "Package deleted." };
  } catch (error) {
    return safeError(error);
  }
}

export async function publishPackageAction(formData: FormData): Promise<PackageActionResult> {
  try {
    const ctx = await context("package.publish");
    const parsed = packageStatusUpdateSchema.parse({ id: formData.get("id"), status: "PUBLISHED" });
    await publishPackage(ctx, parsed.id);
    revalidate(parsed.id);
    return { success: true, message: "Package published." };
  } catch (error) {
    return safeError(error);
  }
}

export async function unpublishPackageAction(formData: FormData): Promise<PackageActionResult> {
  try {
    const ctx = await context("package.publish");
    const parsed = packageStatusUpdateSchema.parse({ id: formData.get("id"), status: "UNPUBLISHED" });
    await unpublishPackage(ctx, parsed.id);
    revalidate(parsed.id);
    return { success: true, message: "Package unpublished." };
  } catch (error) {
    return safeError(error);
  }
}

export async function archivePackageAction(formData: FormData): Promise<PackageActionResult> {
  try {
    const ctx = await context("package.archive");
    const parsed = packageStatusUpdateSchema.parse({ id: formData.get("id"), status: "ARCHIVED" });
    await archivePackage(ctx, parsed.id);
    revalidate(parsed.id);
    return { success: true, message: "Package archived." };
  } catch (error) {
    return safeError(error);
  }
}

export async function uploadPackageBannerAction(formData: FormData): Promise<PackageActionResult> {
  try {
    const ctx = await context("package.update");
    const parsed = packageGalleryUploadSchema.parse({ packageId: formData.get("packageId") });
    const file = formData.get("file");
    if (!(file instanceof File)) throw new Error("Choose a banner image.");
    await uploadPackageBanner(ctx, parsed.packageId, file);
    revalidate(parsed.packageId);
    return { success: true, message: "Banner uploaded." };
  } catch (error) {
    return safeError(error);
  }
}

export async function uploadPackageGalleryImagesAction(formData: FormData): Promise<PackageActionResult> {
  try {
    const ctx = await context("package.update");
    const parsed = packageGalleryUploadSchema.parse({ packageId: formData.get("packageId") });
    const files = formData.getAll("files").filter((file): file is File => file instanceof File && file.size > 0);
    await addPackageGalleryImages(ctx, parsed.packageId, files);
    revalidate(parsed.packageId);
    return { success: true, message: "Gallery images uploaded." };
  } catch (error) {
    return safeError(error);
  }
}

export async function addPackageGalleryImageUrlsAction(formData: FormData): Promise<PackageActionResult> {
  try {
    const ctx = await context("package.update");
    const parsed = packageGalleryUrlSchema.parse({ packageId: formData.get("packageId"), imageUrls: formData.get("imageUrls") });
    await addPackageGalleryImageUrls(ctx, parsed.packageId, parsed.imageUrls);
    revalidate(parsed.packageId);
    return { success: true, message: "Gallery image URLs added." };
  } catch (error) {
    return safeError(error);
  }
}

export async function deletePackageImageAction(formData: FormData): Promise<PackageActionResult> {
  try {
    const ctx = await context("package.update");
    const parsed = deletePackageImageSchema.parse({ imageId: formData.get("imageId"), packageId: formData.get("packageId") });
    await deletePackageImage(ctx, parsed.imageId);
    revalidate(parsed.packageId);
    return { success: true, message: "Gallery image deleted." };
  } catch (error) {
    return safeError(error);
  }
}

export async function reorderPackageImagesAction(formData: FormData): Promise<PackageActionResult> {
  try {
    const ctx = await context("package.update");
    const parsed = packageImageReorderSchema.parse({ packageId: formData.get("packageId"), imageOrders: formData.get("imageOrders") });
    await reorderPackageImages(ctx, parsed.packageId, parsed.imageOrders);
    revalidate(parsed.packageId);
    return { success: true, message: "Gallery order saved." };
  } catch (error) {
    return safeError(error);
  }
}

export async function exportPackagesAction(formData: FormData): Promise<PackageActionResult<{ csv: string }>> {
  try {
    const ctx = await context("package.view");
    const parsed = exportPackagesSchema.parse(values(formData, ["search", "status", "category", "featured", "priceMin", "priceMax", "daysMin", "daysMax", "from", "to", "page", "pageSize", "sortBy", "sortDir"]));
    const csv = await exportPackages(ctx, parsed);
    return { success: true, message: "Packages exported.", data: { csv } };
  } catch (error) {
    return safeError(error);
  }
}

export async function exportPackagePdfAction(formData: FormData): Promise<PackageActionResult<{ base64: string; filename: string }>> {
  try {
    const ctx = await context("package.view");
    const parsed = packagePdfSchema.parse({ id: formData.get("id") });
    const pdf = await exportPackagePdf(ctx, parsed.id);
    return { success: true, message: "Package PDF downloaded.", data: pdf };
  } catch (error) {
    return safeError(error);
  }
}
