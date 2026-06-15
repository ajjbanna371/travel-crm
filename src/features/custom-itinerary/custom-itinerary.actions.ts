"use server";

import { revalidatePath } from "next/cache";
import { requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";
import { uploadFile } from "@/lib/storage";
import { createCustomItinerarySchema, customItineraryPdfSchema, deleteCustomItinerarySchema, updateCustomItinerarySchema, uploadCustomItineraryImageSchema } from "./custom-itinerary.schema";
import { createCustomItinerary, deleteCustomItinerary, exportCustomItineraryPdf, getCustomItinerary, updateCustomItinerary } from "./custom-itinerary.service";
import type { CustomItineraryActionResult } from "./custom-itinerary.types";

async function context(permission: string) {
  const tenant = await requireTenant();
  await requirePermission(permission);
  return { agencyId: tenant.agencyId, userId: tenant.userId };
}

function values(formData: FormData, keys: string[]) {
  return Object.fromEntries(keys.map((key) => [key, formData.get(key) || undefined]));
}

function safeError<T = unknown>(error: unknown): CustomItineraryActionResult<T> {
  if (error && typeof error === "object" && "flatten" in error && typeof error.flatten === "function") {
    return { success: false, error: "Validation failed.", fieldErrors: error.flatten().fieldErrors };
  }
  return { success: false, error: error instanceof Error ? error.message : "Something went wrong." };
}

function revalidate(id?: string) {
  revalidatePath("/agency/custom-itineraries");
  if (id) revalidatePath(`/agency/custom-itineraries/${id}`);
}

export async function createCustomItineraryAction(formData: FormData): Promise<CustomItineraryActionResult<{ id: string }>> {
  try {
    const ctx = await context("itinerary.create");
    const parsed = createCustomItinerarySchema.parse(values(formData, ["title", "slug", "category", "metaTitle", "metaDescription", "coverImageUrl", "duration", "destinationCovered", "tourHighlights", "detailedItinerary", "hotelsOffered", "contentSections"]));
    const itinerary = await createCustomItinerary(ctx, parsed);
    revalidate(itinerary.id);
    return { success: true, message: "Custom itinerary created.", data: { id: itinerary.id } };
  } catch (error) {
    return safeError(error);
  }
}

export async function updateCustomItineraryAction(payload: unknown): Promise<CustomItineraryActionResult> {
  try {
    const ctx = await context("itinerary.update");
    const parsed = updateCustomItinerarySchema.parse(payload);
    await updateCustomItinerary(ctx, parsed);
    revalidate(parsed.id);
    return { success: true, message: "Custom itinerary saved." };
  } catch (error) {
    return safeError(error);
  }
}

export async function updateCustomItineraryFormAction(formData: FormData): Promise<CustomItineraryActionResult> {
  try {
    const ctx = await context("itinerary.update");
    const { id } = deleteCustomItinerarySchema.parse({ id: formData.get("id") });
    const existing = await getCustomItinerary(ctx, id);
    if (!existing) throw new Error("Custom itinerary not found.");
    const parsed = createCustomItinerarySchema.parse(values(formData, ["title", "slug", "category", "metaTitle", "metaDescription", "coverImageUrl", "duration", "destinationCovered", "tourHighlights", "detailedItinerary", "hotelsOffered", "contentSections"]));
    await updateCustomItinerary(ctx, {
      ...parsed,
      id,
      status: existing.status,
      data: {
        ...existing.data,
        tourHighlights: parsed.tourHighlights,
        detailedItinerary: parsed.detailedItinerary,
        hotelsOffered: parsed.hotelsOffered,
        contentSections: parsed.contentSections
      }
    });
    revalidate(id);
    return { success: true, message: "Custom itinerary updated." };
  } catch (error) {
    return safeError(error);
  }
}

export async function deleteCustomItineraryAction(formData: FormData): Promise<CustomItineraryActionResult> {
  try {
    const ctx = await context("itinerary.delete");
    const parsed = deleteCustomItinerarySchema.parse({ id: formData.get("id") });
    await deleteCustomItinerary(ctx, parsed.id);
    revalidate(parsed.id);
    return { success: true, message: "Custom itinerary deleted." };
  } catch (error) {
    return safeError(error);
  }
}

export async function uploadCustomItineraryImageAction(formData: FormData): Promise<CustomItineraryActionResult<{ url: string }>> {
  try {
    const ctx = await context("itinerary.update");
    const parsed = uploadCustomItineraryImageSchema.parse({ itineraryId: formData.get("itineraryId"), dayId: formData.get("dayId") || undefined, scope: formData.get("scope") || "day" });
    const itinerary = await getCustomItinerary(ctx, parsed.itineraryId);
    if (!itinerary) throw new Error("Custom itinerary not found.");
    const file = formData.get("file");
    if (!(file instanceof File) || file.size === 0) throw new Error("Image file is required.");
    const upload = await uploadFile(file, { fileType: "PACKAGE_IMAGE", folder: `custom-itineraries/${parsed.itineraryId}/${parsed.dayId ?? "cover"}/${parsed.scope}` });
    return { success: true, message: "Image uploaded.", data: { url: upload.fileUrl } };
  } catch (error) {
    return safeError(error);
  }
}

export async function exportCustomItineraryPdfAction(formData: FormData): Promise<CustomItineraryActionResult<{ base64: string; filename: string }>> {
  try {
    const ctx = await context("itinerary.view");
    const parsed = customItineraryPdfSchema.parse({ id: formData.get("id") });
    const pdf = await exportCustomItineraryPdf(ctx, parsed.id);
    return { success: true, message: "Custom itinerary PDF downloaded.", data: pdf };
  } catch (error) {
    return safeError(error);
  }
}
