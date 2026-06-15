"use server";

import { revalidatePath } from "next/cache";
import { requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";
import { uploadFile } from "@/lib/storage";
import { getUserPermissionKeys } from "@/features/permissions/permissions.service";
import { createCustomerQuotation, createProformaInvoice, exportProformaInvoice, sendProformaInvoice, updateProformaInvoice } from "./proforma-invoices.service";
import { customerQuotationSchema, proformaDownloadSchema, proformaInvoiceSchema, proformaSendSchema, updateProformaInvoiceSchema } from "./proforma-invoices.schema";
import type { ProformaActionResult, ProformaContext } from "./proforma-invoices.types";

async function context(permission: string): Promise<ProformaContext> {
  const tenant = await requireTenant();
  await requirePermission(permission);
  return { agencyId: tenant.agencyId, userId: tenant.userId, userRole: tenant.userRole, permissions: await getUserPermissionKeys(tenant.userId) };
}

function parseItems(formData: FormData) {
  const serials = formData.getAll("serialNo");
  const descriptions = formData.getAll("description");
  const amounts = formData.getAll("amount");
  return descriptions.map((description, index) => ({
    serialNo: serials[index] || index + 1,
    description,
    amount: amounts[index] || 0
  }));
}

function field(formData: FormData, name: string) {
  return formData.get(name);
}

function selectedFile(formData: FormData, name: string) {
  const value = formData.get(name);
  return value instanceof File && value.size > 0 ? value : null;
}

async function parseDetails(formData: FormData, agencyId: string) {
  const [qrUpload, signatureUpload] = await Promise.all([
    selectedFile(formData, "qrImage") ? uploadFile(selectedFile(formData, "qrImage")!, { folder: `agencies/${agencyId}/proforma-invoices/qr`, fileType: "OTHER" }) : null,
    selectedFile(formData, "signatureImage") ? uploadFile(selectedFile(formData, "signatureImage")!, { folder: `agencies/${agencyId}/proforma-invoices/signatures`, fileType: "OTHER" }) : null
  ]);
  return {
    billingNo: field(formData, "billingNo"),
    billingDate: field(formData, "billingDate"),
    tripStartDate: field(formData, "tripStartDate"),
    tripEndDate: field(formData, "tripEndDate"),
    agencyGstNumber: field(formData, "agencyGstNumber"),
    agencyLogoUrl: field(formData, "agencyLogoUrl"),
    agencyName: field(formData, "agencyName"),
    agencyCity: field(formData, "agencyCity"),
    agencyState: field(formData, "agencyState"),
    agencyPincode: field(formData, "agencyPincode"),
    agencyPhone: field(formData, "agencyPhone"),
    agencyWhatsapp: field(formData, "agencyWhatsapp"),
    agencyAddress: field(formData, "agencyAddress"),
    agencyWebsite: field(formData, "agencyWebsite"),
    agencyEmail: field(formData, "agencyEmail"),
    customerContactNo: field(formData, "customerContactNo"),
    customerEmail: field(formData, "customerEmail"),
    noOfGuests: field(formData, "noOfGuests"),
    assignedVehicleNo: field(formData, "assignedVehicleNo"),
    partyGstNo: field(formData, "partyGstNo"),
    driverName: field(formData, "driverName"),
    bankName: field(formData, "bankName"),
    bankAccountNumber: field(formData, "bankAccountNumber"),
    bankIfscCode: field(formData, "bankIfscCode"),
    bankBranchLocation: field(formData, "bankBranchLocation"),
    qrImageUrl: qrUpload?.fileUrl ?? field(formData, "existingQrImageUrl"),
    signatureImageUrl: signatureUpload?.fileUrl ?? field(formData, "existingSignatureImageUrl"),
    taxableAmount: field(formData, "taxableAmount"),
    sgstRate: field(formData, "sgstRate"),
    cgstRate: field(formData, "cgstRate"),
    termsAndConditions: field(formData, "termsAndConditions")
  };
}

function safeError<T = unknown>(error: unknown): ProformaActionResult<T> {
  if (error && typeof error === "object" && "flatten" in error && typeof error.flatten === "function") {
    return { success: false, error: "Validation failed.", fieldErrors: error.flatten().fieldErrors };
  }
  return { success: false, error: error instanceof Error ? error.message : "Something went wrong." };
}

function revalidate(id?: string, customerId?: string, leadId?: string) {
  revalidatePath("/agency/proforma-invoices");
  if (id) {
    revalidatePath(`/agency/proforma-invoices/${id}`);
    revalidatePath(`/agency/proforma-invoices/${id}/edit`);
  }
  if (customerId) revalidatePath(`/agency/customers/${customerId}`);
  if (leadId) revalidatePath(`/agency/leads/${leadId}`);
}

export async function createProformaInvoiceAction(formData: FormData): Promise<ProformaActionResult<{ id: string }>> {
  try {
    const ctx = await context("proforma.create");
    const parsed = proformaInvoiceSchema.parse({
      customerId: formData.get("customerId"),
      leadId: formData.get("leadId"),
      companyName: formData.get("companyName"),
      tripId: formData.get("tripId"),
      items: parseItems(formData),
      details: await parseDetails(formData, ctx.agencyId)
    });
    const invoice = await createProformaInvoice(ctx, parsed);
    revalidate(invoice.id, invoice.customerId ?? undefined, invoice.leadId ?? undefined);
    return { success: true, message: "Proforma invoice created.", data: { id: invoice.id } };
  } catch (error) {
    return safeError(error);
  }
}

export async function updateProformaInvoiceAction(formData: FormData): Promise<ProformaActionResult<{ id: string }>> {
  try {
    const ctx = await context("proforma.update");
    const parsed = updateProformaInvoiceSchema.parse({
      id: formData.get("id"),
      customerId: formData.get("customerId"),
      leadId: formData.get("leadId"),
      companyName: formData.get("companyName"),
      tripId: formData.get("tripId"),
      items: parseItems(formData),
      details: await parseDetails(formData, ctx.agencyId)
    });
    const invoice = await updateProformaInvoice(ctx, parsed);
    revalidate(invoice.id, invoice.customerId ?? undefined, invoice.leadId ?? undefined);
    return { success: true, message: "Proforma invoice updated.", data: { id: invoice.id } };
  } catch (error) {
    return safeError(error);
  }
}

export async function exportProformaInvoiceAction(formData: FormData): Promise<ProformaActionResult<{ base64: string; filename: string; mimeType: string }>> {
  try {
    const ctx = await context("proforma.view");
    const parsed = proformaDownloadSchema.parse({ id: formData.get("id"), format: formData.get("format") });
    const file = await exportProformaInvoice(ctx, parsed.id, parsed.format);
    return { success: true, message: "Proforma invoice downloaded.", data: file };
  } catch (error) {
    return safeError(error);
  }
}

export async function sendProformaInvoiceAction(formData: FormData): Promise<ProformaActionResult> {
  try {
    const channel = formData.get("channel");
    const ctx = await context(channel === "email" ? "gmail.send" : "whatsapp.send");
    await requirePermission("proforma.send");
    const parsed = proformaSendSchema.parse({ id: formData.get("id"), channel, message: formData.get("message") || undefined });
    const invoice = await sendProformaInvoice(ctx, parsed.id, parsed.channel, parsed.message);
    revalidate(invoice.id, invoice.customerId ?? undefined, invoice.leadId ?? undefined);
    return { success: true, message: parsed.channel === "email" ? "Proforma invoice emailed." : "Proforma invoice queued for WhatsApp." };
  } catch (error) {
    return safeError(error);
  }
}

export async function createAndSendCustomerQuotationAction(formData: FormData): Promise<ProformaActionResult<{ id: string }>> {
  try {
    const channel = formData.get("channel");
    const ctx = await context(channel === "email" ? "gmail.send" : "whatsapp.send");
    await requirePermission("proforma.create");
    await requirePermission("proforma.send");
    const parsed = customerQuotationSchema.parse({
      customerId: formData.get("customerId"),
      destination: formData.get("destination"),
      pickupLocation: formData.get("pickupLocation") || undefined,
      dropLocation: formData.get("dropLocation") || undefined,
      tripStartDate: formData.get("tripStartDate") || undefined,
      tripEndDate: formData.get("tripEndDate") || undefined,
      vehicleType: formData.get("vehicleType") || undefined,
      noOfGuests: formData.get("noOfGuests") || undefined,
      amount: formData.get("amount"),
      notes: formData.get("notes") || undefined,
      channel
    });
    const invoice = await createCustomerQuotation(ctx, parsed);
    revalidate(invoice.id, invoice.customerId ?? undefined, invoice.leadId ?? undefined);
    return { success: true, message: `Quotation created and sent via ${parsed.channel}.`, data: { id: invoice.id } };
  } catch (error) {
    return safeError(error);
  }
}
