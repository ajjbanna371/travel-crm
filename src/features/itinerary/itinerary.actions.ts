"use server";

import { revalidatePath } from "next/cache";
import { requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";
import { getUserPermissionKeys } from "@/features/permissions/permissions.service";
import {
  activitySchema,
  addPackageDaySchema,
  applyItineraryTemplateSchema,
  deleteActivitySchema,
  deleteItineraryTemplateSchema,
  deletePackageDaySchema,
  deleteStaySchema,
  duplicatePackageDaySchema,
  foodSchema,
  notesSchema,
  reorderActivitiesSchema,
  reorderPackageDaysSchema,
  saveItineraryTemplateSchema,
  staySchema,
  transportSchema,
  updatePackageDaySchema
} from "./itinerary.schema";
import {
  addActivity,
  addPackageDay,
  applyItineraryTemplate,
  deleteActivity,
  deleteItineraryTemplate,
  deletePackageDay,
  deleteStay,
  duplicatePackageDay,
  reorderActivities,
  reorderPackageDays,
  saveItineraryAsTemplate,
  updateActivity,
  updatePackageDay,
  upsertFood,
  upsertNotes,
  upsertStay,
  upsertTransport
} from "./itinerary.service";
import type { ItineraryActionResult, ItineraryContext } from "./itinerary.types";

async function context(permission: string, extra?: string): Promise<ItineraryContext> {
  const tenant = await requireTenant();
  await requirePermission(permission);
  if (extra) await requirePermission(extra);
  return { agencyId: tenant.agencyId, userId: tenant.userId, userRole: tenant.userRole, permissions: await getUserPermissionKeys(tenant.userId) };
}

function values(formData: FormData, keys: string[]) {
  return Object.fromEntries(keys.map((key) => [key, formData.get(key) || undefined]));
}

function safeError<T = unknown>(error: unknown): ItineraryActionResult<T> {
  if (error && typeof error === "object" && "flatten" in error && typeof error.flatten === "function") {
    return { success: false, error: "Validation failed.", fieldErrors: error.flatten().fieldErrors };
  }
  return { success: false, error: error instanceof Error ? error.message : "Something went wrong." };
}

function revalidate(packageId?: string) {
  if (packageId) {
    revalidatePath(`/agency/packages/${packageId}`);
    revalidatePath(`/agency/packages/${packageId}/itinerary`);
    revalidatePath(`/agency/packages/${packageId}/builder`);
    revalidatePath(`/agency/packages/${packageId}/itinerary/preview`);
  }
  revalidatePath("/agency/itinerary-templates");
  revalidatePath("/agency/dashboard");
}

const dayKeys = ["packageId", "title", "city", "location", "route", "startTime", "endTime", "description", "images", "videos"];
const activityKeys = ["dayId", "activityId", "name", "type", "startTime", "endTime", "location", "price", "description", "isIncluded", "imageUrl", "sortOrder"];
const stayKeys = ["dayId", "stayId", "hotelName", "hotelCategory", "roomType", "checkInTime", "checkOutTime", "isIncluded", "images"];

export async function addPackageDayAction(formData: FormData): Promise<ItineraryActionResult<{ id: string }>> {
  try {
    const ctx = await context("itinerary.create");
    const parsed = addPackageDaySchema.parse(values(formData, dayKeys));
    const day = await addPackageDay(ctx, parsed.packageId, parsed);
    revalidate(parsed.packageId);
    return { success: true, message: "Day added.", data: { id: day.id } };
  } catch (error) { return safeError(error); }
}

export async function updatePackageDayAction(formData: FormData): Promise<ItineraryActionResult> {
  try {
    const ctx = await context("itinerary.update");
    const parsed = updatePackageDaySchema.parse({ dayId: formData.get("dayId"), ...values(formData, ["title", "city", "location", "route", "startTime", "endTime", "description", "images", "videos", "dayNumber", "sortOrder"]) });
    const day = await updatePackageDay(ctx, parsed.dayId, parsed);
    revalidate(day.packageId);
    return { success: true, message: "Day saved." };
  } catch (error) { return safeError(error); }
}

export async function deletePackageDayAction(formData: FormData): Promise<ItineraryActionResult> {
  try {
    const ctx = await context("itinerary.delete");
    const parsed = deletePackageDaySchema.parse({ dayId: formData.get("dayId"), packageId: formData.get("packageId") });
    await deletePackageDay(ctx, parsed.dayId);
    revalidate(parsed.packageId);
    return { success: true, message: "Day deleted." };
  } catch (error) { return safeError(error); }
}

export async function duplicatePackageDayAction(formData: FormData): Promise<ItineraryActionResult> {
  try {
    const ctx = await context("itinerary.create");
    const parsed = duplicatePackageDaySchema.parse({ dayId: formData.get("dayId"), packageId: formData.get("packageId") });
    await duplicatePackageDay(ctx, parsed.dayId);
    revalidate(parsed.packageId);
    return { success: true, message: "Day duplicated." };
  } catch (error) { return safeError(error); }
}

export async function reorderPackageDaysAction(formData: FormData): Promise<ItineraryActionResult> {
  try {
    const ctx = await context("itinerary.update");
    const parsed = reorderPackageDaysSchema.parse({ packageId: formData.get("packageId"), orderedDayIds: formData.get("orderedDayIds") });
    await reorderPackageDays(ctx, parsed.packageId, parsed.orderedDayIds);
    revalidate(parsed.packageId);
    return { success: true, message: "Days reordered." };
  } catch (error) { return safeError(error); }
}

export async function addActivityAction(formData: FormData): Promise<ItineraryActionResult> {
  try {
    const ctx = await context("itinerary.update");
    const parsed = activitySchema.parse(values(formData, activityKeys));
    if (!parsed.dayId) throw new Error("Day is required.");
    await addActivity(ctx, parsed.dayId, parsed);
    revalidate(String(formData.get("packageId") || ""));
    return { success: true, message: "Activity added." };
  } catch (error) { return safeError(error); }
}

export async function updateActivityAction(formData: FormData): Promise<ItineraryActionResult> {
  try {
    const ctx = await context("itinerary.update");
    const parsed = activitySchema.parse(values(formData, activityKeys));
    if (!parsed.activityId) throw new Error("Activity is required.");
    await updateActivity(ctx, parsed.activityId, parsed);
    revalidate(String(formData.get("packageId") || ""));
    return { success: true, message: "Activity saved." };
  } catch (error) { return safeError(error); }
}

export async function deleteActivityAction(formData: FormData): Promise<ItineraryActionResult> {
  try {
    const ctx = await context("itinerary.update");
    const parsed = deleteActivitySchema.parse({ activityId: formData.get("activityId"), packageId: formData.get("packageId") });
    await deleteActivity(ctx, parsed.activityId);
    revalidate(parsed.packageId);
    return { success: true, message: "Activity deleted." };
  } catch (error) { return safeError(error); }
}

export async function reorderActivitiesAction(formData: FormData): Promise<ItineraryActionResult> {
  try {
    const ctx = await context("itinerary.update");
    const parsed = reorderActivitiesSchema.parse({ dayId: formData.get("dayId"), packageId: formData.get("packageId"), orderedActivityIds: formData.get("orderedActivityIds") });
    await reorderActivities(ctx, parsed.dayId, parsed.orderedActivityIds);
    revalidate(parsed.packageId);
    return { success: true, message: "Activities reordered." };
  } catch (error) { return safeError(error); }
}

export async function upsertStayAction(formData: FormData): Promise<ItineraryActionResult> {
  try {
    const ctx = await context("itinerary.update");
    const parsed = staySchema.parse(values(formData, stayKeys));
    await upsertStay(ctx, parsed.dayId, parsed);
    revalidate(String(formData.get("packageId") || ""));
    return { success: true, message: "Stay saved." };
  } catch (error) { return safeError(error); }
}

export async function deleteStayAction(formData: FormData): Promise<ItineraryActionResult> {
  try {
    const ctx = await context("itinerary.update");
    const parsed = deleteStaySchema.parse({ stayId: formData.get("stayId"), packageId: formData.get("packageId") });
    await deleteStay(ctx, parsed.stayId);
    revalidate(parsed.packageId);
    return { success: true, message: "Stay deleted." };
  } catch (error) { return safeError(error); }
}

export async function upsertFoodAction(formData: FormData): Promise<ItineraryActionResult> {
  try {
    const ctx = await context("itinerary.update");
    const parsed = foodSchema.parse(values(formData, ["dayId", "breakfastIncluded", "lunchIncluded", "dinnerIncluded", "snacksIncluded", "customFoodNotes"]));
    await upsertFood(ctx, parsed.dayId, parsed);
    revalidate(String(formData.get("packageId") || ""));
    return { success: true, message: "Food saved." };
  } catch (error) { return safeError(error); }
}

export async function upsertTransportAction(formData: FormData): Promise<ItineraryActionResult> {
  try {
    const ctx = await context("itinerary.update");
    const parsed = transportSchema.parse(values(formData, ["dayId", "pickupLocation", "dropLocation", "vehicleCategoryId", "distance", "approxTravelTime"]));
    await upsertTransport(ctx, parsed.dayId, parsed);
    revalidate(String(formData.get("packageId") || ""));
    return { success: true, message: "Transport saved." };
  } catch (error) { return safeError(error); }
}

export async function upsertNotesAction(formData: FormData): Promise<ItineraryActionResult> {
  try {
    const ctx = await context("itinerary.update");
    const parsed = notesSchema.parse(values(formData, ["dayId", "specialInstructions", "customerNotes", "internalAdminNotes"]));
    await upsertNotes(ctx, parsed.dayId, parsed);
    revalidate(String(formData.get("packageId") || ""));
    return { success: true, message: "Notes saved." };
  } catch (error) { return safeError(error); }
}

export async function saveItineraryAsTemplateAction(formData: FormData): Promise<ItineraryActionResult> {
  try {
    const ctx = await context("itinerary.template");
    const parsed = saveItineraryTemplateSchema.parse(values(formData, ["packageId", "name", "description"]));
    await saveItineraryAsTemplate(ctx, parsed.packageId, parsed);
    revalidate(parsed.packageId);
    return { success: true, message: "Template saved." };
  } catch (error) { return safeError(error); }
}

export async function applyItineraryTemplateAction(formData: FormData): Promise<ItineraryActionResult> {
  try {
    const ctx = await context("itinerary.template", "itinerary.update");
    const parsed = applyItineraryTemplateSchema.parse(values(formData, ["templateId", "packageId", "mode"]));
    await applyItineraryTemplate(ctx, parsed.templateId, parsed.packageId, parsed.mode);
    revalidate(parsed.packageId);
    return { success: true, message: "Template applied." };
  } catch (error) { return safeError(error); }
}

export async function deleteItineraryTemplateAction(formData: FormData): Promise<ItineraryActionResult> {
  try {
    const ctx = await context("itinerary.template");
    const parsed = deleteItineraryTemplateSchema.parse({ templateId: formData.get("templateId") });
    await deleteItineraryTemplate(ctx, parsed.templateId);
    revalidate();
    return { success: true, message: "Template deleted." };
  } catch (error) { return safeError(error); }
}
