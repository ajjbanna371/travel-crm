"use server";

import { revalidatePath } from "next/cache";
import { requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";
import { getUserPermissionKeys } from "@/features/permissions/permissions.service";
import { createQuotationSchema, sendQuotationSchema, quotationIdSchema, updateQuotationSchema, updateQuotationStatusSchema } from "./quotations.schema";
import { createQuotation, reviseQuotation, sendQuotation, softDeleteQuotation, updateQuotation, updateQuotationStatus } from "./quotations.service";
import type { QuotationActionResult, QuotationContext } from "./quotations.types";

async function context(permission: string): Promise<QuotationContext> {
  const tenant = await requireTenant();
  await requirePermission(permission);
  return { agencyId: tenant.agencyId, userId: tenant.userId, userRole: tenant.userRole, permissions: await getUserPermissionKeys(tenant.userId) };
}

function values(formData: FormData, keys: string[]) { return Object.fromEntries(keys.map((key) => [key, formData.get(key) || undefined])); }
function safeError<T = unknown>(error: unknown): QuotationActionResult<T> {
  if (error && typeof error === "object" && "flatten" in error && typeof error.flatten === "function") return { success: false, error: "Validation failed.", fieldErrors: error.flatten().fieldErrors };
  return { success: false, error: error instanceof Error ? error.message : "Something went wrong." };
}
function revalidate(id?: string, leadId?: string) {
  revalidatePath("/agency/quotations");
  revalidatePath("/agency/leads");
  if (id) {
    revalidatePath(`/agency/quotations/${id}`);
    revalidatePath(`/agency/quotations/${id}/edit`);
  }
  if (leadId) revalidatePath(`/agency/leads/${leadId}`);
}
function parseLineItems(formData: FormData) {
  const types = formData.getAll("itemType");
  const descriptions = formData.getAll("itemDescription");
  const amounts = formData.getAll("itemAmount");
  return descriptions.map((description, index) => ({ type: types[index], description, amount: amounts[index] })).filter((item) => String(item.description || "").trim() || Number(item.amount || 0) > 0);
}

export async function createQuotationAction(formData: FormData): Promise<QuotationActionResult<{ id: string }>> {
  try {
    const ctx = await context("quotation.create");
    const parsed = createQuotationSchema.parse({ ...values(formData, ["leadId", "selectedPackageId", "packageEstimate", "hotelEstimate", "transportEstimate", "activityEstimate", "taxRate", "discount", "markup", "expiresAt", "notes"]), lineItems: parseLineItems(formData) });
    const quotation = await createQuotation(ctx, parsed);
    revalidate(quotation.id, quotation.leadId);
    return { success: true, message: "Quotation created.", data: { id: quotation.id } };
  } catch (error) { return safeError(error); }
}

export async function updateQuotationAction(formData: FormData): Promise<QuotationActionResult<{ id: string }>> {
  try {
    const ctx = await context("quotation.update");
    const parsed = updateQuotationSchema.parse({ ...values(formData, ["id", "leadId", "selectedPackageId", "packageEstimate", "hotelEstimate", "transportEstimate", "activityEstimate", "taxRate", "discount", "markup", "expiresAt", "notes", "status"]), lineItems: parseLineItems(formData) });
    const quotation = await updateQuotation(ctx, parsed);
    revalidate(quotation.id, quotation.leadId);
    return { success: true, message: "Quotation updated.", data: { id: quotation.id } };
  } catch (error) { return safeError(error); }
}

export async function reviseQuotationAction(formData: FormData): Promise<QuotationActionResult<{ id: string }>> {
  try {
    const ctx = await context("quotation.update");
    const parsed = quotationIdSchema.parse({ id: formData.get("id") });
    const quotation = await reviseQuotation(ctx, parsed.id);
    revalidate(quotation.id, quotation.leadId);
    return { success: true, message: "Quotation revised.", data: { id: quotation.id } };
  } catch (error) { return safeError(error); }
}

export async function sendQuotationAction(formData: FormData): Promise<QuotationActionResult> {
  try {
    const parsed = sendQuotationSchema.parse({ id: formData.get("id"), channel: formData.get("channel") || "email", message: formData.get("message") || undefined });
    const ctx = await context(parsed.channel === "email" ? "gmail.send" : "whatsapp.send");
    await requirePermission("quotation.send");
    const quotation = await sendQuotation(ctx, parsed.id, parsed.channel, parsed.message);
    revalidate(quotation.id, quotation.leadId);
    return { success: true, message: "Quotation sent." };
  } catch (error) { return safeError(error); }
}

export async function updateQuotationStatusAction(formData: FormData): Promise<QuotationActionResult> {
  try {
    const ctx = await context("quotation.update");
    const parsed = updateQuotationStatusSchema.parse({ id: formData.get("id"), status: formData.get("status") });
    const quotation = await updateQuotationStatus(ctx, parsed.id, parsed.status);
    revalidate(quotation.id, quotation.leadId);
    return { success: true, message: "Quotation status updated." };
  } catch (error) { return safeError(error); }
}

export async function deleteQuotationAction(formData: FormData): Promise<QuotationActionResult<{ leadId: string; bookingId: string | null }>> {
  try {
    const ctx = await context("quotation.update");
    const parsed = quotationIdSchema.parse({ id: formData.get("id") });
    const quotation = await softDeleteQuotation(ctx, parsed.id);
    revalidate(quotation.id, quotation.leadId);
    if (quotation.bookingId) revalidatePath(`/agency/bookings/${quotation.bookingId}`);
    return { success: true, message: "Quotation deleted.", data: { leadId: quotation.leadId, bookingId: quotation.bookingId } };
  } catch (error) { return safeError(error); }
}
