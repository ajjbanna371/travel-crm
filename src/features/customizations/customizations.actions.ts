"use server";

import { revalidatePath } from "next/cache";
import { requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";
import { getUserPermissionKeys } from "@/features/permissions/permissions.service";
import { getPublicAgencyContext } from "@/features/public-site/public.service";
import { approveCustomizationSchema, customizationFiltersSchema, exportCustomizationsSchema, modifyCustomizationSchema, rejectCustomizationSchema, sendCustomizationWhatsappSchema, submitPackageCustomizationSchema, updateCustomizationPriceSchema } from "./customizations.schema";
import { approveCustomization, exportCustomizations, modifyCustomization, rejectCustomization, sendCustomizationWhatsapp, submitPackageCustomization, updateCustomizationPrice } from "./customizations.service";
import type { CustomizationActionResult, CustomizationContext } from "./customizations.types";

async function context(permission: string): Promise<CustomizationContext> {
  const tenant = await requireTenant();
  await requirePermission(permission);
  return { agencyId: tenant.agencyId, userId: tenant.userId, userRole: tenant.userRole, permissions: await getUserPermissionKeys(tenant.userId) };
}
function values(formData: FormData, keys: string[]) { return Object.fromEntries(keys.map((key) => [key, formData.get(key) || undefined])); }
function safeError<T = unknown>(error: unknown): CustomizationActionResult<T> {
  if (error && typeof error === "object" && "flatten" in error && typeof error.flatten === "function") return { success: false, error: "Validation failed.", fieldErrors: error.flatten().fieldErrors };
  return { success: false, error: error instanceof Error ? error.message : "Something went wrong." };
}
function revalidate(id?: string, bookingId?: string) {
  revalidatePath("/agency/customizations");
  revalidatePath("/agency/dashboard");
  if (id) revalidatePath(`/agency/customizations/${id}`);
  if (bookingId) {
    revalidatePath(`/agency/bookings/${bookingId}`);
    revalidatePath(`/agency/bookings/${bookingId}/customizations`);
  }
}

export async function submitPackageCustomizationAction(formData: FormData): Promise<CustomizationActionResult> {
  try {
    const ctx = await getPublicAgencyContext();
    const parsed = submitPackageCustomizationSchema.parse({ ...values(formData, ["packageSlug", "name", "mobile", "whatsapp", "email", "travelDate", "adults", "children", "extraActivityDetails", "hotelUpgradePreference", "extraDayCount", "vehicleTypePreference", "foodPreference", "tourType", "budget", "customSuggestion", "specialRequirements"]), requestTypes: formData.getAll("requestTypes"), addons: formData.getAll("addons") });
    await submitPackageCustomization(ctx, parsed.packageSlug, parsed);
    revalidatePath(`/packages/${parsed.packageSlug}`);
    return { success: true, message: "Customization request submitted. Our travel expert will contact you shortly." };
  } catch (error) { return safeError(error); }
}

export async function approveCustomizationAction(formData: FormData): Promise<CustomizationActionResult> {
  try { const ctx = await context("booking.update"); const parsed = approveCustomizationSchema.parse(values(formData, ["customizationId", "adminResponse", "priceChange"])); const row = await approveCustomization(ctx, parsed.customizationId, parsed); revalidate(parsed.customizationId, row.bookingId); return { success: true, message: "Customization approved." }; } catch (error) { return safeError(error); }
}
export async function rejectCustomizationAction(formData: FormData): Promise<CustomizationActionResult> {
  try { const ctx = await context("booking.update"); const parsed = rejectCustomizationSchema.parse(values(formData, ["customizationId", "adminResponse"])); const row = await rejectCustomization(ctx, parsed.customizationId, parsed); revalidate(parsed.customizationId, row.bookingId); return { success: true, message: "Customization rejected." }; } catch (error) { return safeError(error); }
}
export async function modifyCustomizationAction(formData: FormData): Promise<CustomizationActionResult> {
  try { const ctx = await context("booking.update"); const parsed = modifyCustomizationSchema.parse(values(formData, ["customizationId", "adminResponse", "requestDetails", "priceChange"])); const row = await modifyCustomization(ctx, parsed.customizationId, parsed); revalidate(parsed.customizationId, row.bookingId); return { success: true, message: "Customization modified." }; } catch (error) { return safeError(error); }
}
export async function updateCustomizationPriceAction(formData: FormData): Promise<CustomizationActionResult> {
  try { const ctx = await context("booking.update"); const parsed = updateCustomizationPriceSchema.parse(values(formData, ["customizationId", "priceChange"])); const row = await updateCustomizationPrice(ctx, parsed.customizationId, parsed); revalidate(parsed.customizationId, row.bookingId); return { success: true, message: "Customization price updated." }; } catch (error) { return safeError(error); }
}
export async function sendCustomizationWhatsappAction(formData: FormData): Promise<CustomizationActionResult> {
  try { const ctx = await context("whatsapp.send"); const parsed = sendCustomizationWhatsappSchema.parse({ customizationId: formData.get("customizationId") }); await sendCustomizationWhatsapp(ctx, parsed.customizationId); revalidate(parsed.customizationId); return { success: true, message: "WhatsApp update queued." }; } catch (error) { return safeError(error); }
}
export async function exportCustomizationsAction(formData: FormData): Promise<CustomizationActionResult<{ csv: string }>> {
  try { const ctx = await context("booking.view"); const parsed = exportCustomizationsSchema.parse(values(formData, ["search", "status", "requestType", "pendingOnly", "travelFrom", "travelTo", "createdFrom", "createdTo", "page", "pageSize"])); const csv = await exportCustomizations(ctx, parsed); return { success: true, message: "Customizations exported.", data: { csv } }; } catch (error) { return safeError(error); }
}
