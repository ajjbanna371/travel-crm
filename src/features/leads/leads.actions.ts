"use server";

import { revalidatePath } from "next/cache";
import { requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";
import { getUserPermissionKeys } from "@/features/permissions/permissions.service";
import {
  assignLeadSchema,
  completeLeadFollowUpSchema,
  convertLeadToBookingSchema,
  convertLeadToCustomerSchema,
  createLeadFollowUpSchema,
  createLeadNoteSchema,
  createLeadSchema,
  deleteLeadSchema,
  exportLeadsSchema,
  sendLeadPackageGmailSchema,
  updateLeadStatusSchema,
  updateLeadSchema
} from "./leads.schema";
import {
  assignLeadToStaff,
  completeLeadFollowUp,
  convertLeadToBooking,
  convertLeadToCustomer,
  createLead,
  createLeadFollowUp,
  createLeadNote,
  exportLeads,
  sendLeadPackageGmail,
  softDeleteLead,
  updateLead,
  updateLeadStatus
} from "./leads.service";
import type { LeadActionResult, LeadContext } from "./leads.types";

async function context(permission: string, extra?: string): Promise<LeadContext> {
  const tenant = await requireTenant();
  await requirePermission(permission);
  if (extra) await requirePermission(extra);
  return { agencyId: tenant.agencyId, userId: tenant.userId, userRole: tenant.userRole, permissions: await getUserPermissionKeys(tenant.userId) };
}

function values(formData: FormData, keys: string[]) { return Object.fromEntries(keys.map((key) => [key, formData.get(key) || undefined])); }
function safeError<T = unknown>(error: unknown): LeadActionResult<T> {
  if (error && typeof error === "object" && "flatten" in error && typeof error.flatten === "function") return { success: false, error: "Validation failed.", fieldErrors: error.flatten().fieldErrors };
  return { success: false, error: error instanceof Error ? error.message : "Something went wrong." };
}
function revalidate(leadId?: string) {
  revalidatePath("/agency/leads");
  revalidatePath("/agency/leads/kanban");
  revalidatePath("/agency/dashboard");
  if (leadId) {
    revalidatePath(`/agency/leads/${leadId}`);
    revalidatePath(`/agency/leads/${leadId}/edit`);
  }
}

export async function createLeadAction(formData: FormData): Promise<LeadActionResult<{ id: string }>> {
  try {
    const ctx = await context("lead.create");
    const parsed = createLeadSchema.parse(values(formData, ["name", "phone", "whatsapp", "email", "destination", "pickupLocation", "dropLocation", "travelDate", "tripEndDate", "vehicleType", "persons", "adults", "children", "budget", "source", "websitePage", "websiteFormName", "requestedBenefits", "assignedStaffId", "status", "followUpDate", "notes"]));
    const lead = await createLead(ctx, parsed);
    revalidate(lead.id);
    return { success: true, message: "Lead created.", data: { id: lead.id } };
  } catch (error) { return safeError(error); }
}

export async function updateLeadAction(formData: FormData): Promise<LeadActionResult<{ id: string }>> {
  try {
    const ctx = await context("lead.update");
    const parsed = updateLeadSchema.parse(values(formData, ["id", "name", "phone", "whatsapp", "email", "destination", "pickupLocation", "dropLocation", "travelDate", "tripEndDate", "vehicleType", "persons", "adults", "children", "budget", "source", "websitePage", "websiteFormName", "requestedBenefits", "assignedStaffId", "status", "followUpDate", "notes"]));
    await updateLead(ctx, parsed.id, parsed);
    revalidate(parsed.id);
    return { success: true, message: "Lead updated.", data: { id: parsed.id } };
  } catch (error) { return safeError(error); }
}

export async function deleteLeadAction(formData: FormData): Promise<LeadActionResult> {
  try {
    const ctx = await context("lead.delete");
    const parsed = deleteLeadSchema.parse({ id: formData.get("id") });
    await softDeleteLead(ctx, parsed.id);
    revalidate(parsed.id);
    return { success: true, message: "Lead archived." };
  } catch (error) { return safeError(error); }
}

export async function assignLeadAction(formData: FormData): Promise<LeadActionResult> {
  try {
    const ctx = await context("lead.assign");
    const parsed = assignLeadSchema.parse({ leadId: formData.get("leadId"), staffId: formData.get("staffId") || undefined });
    await assignLeadToStaff(ctx, parsed.leadId, parsed.staffId || null);
    revalidate(parsed.leadId);
    return { success: true, message: "Lead assigned." };
  } catch (error) { return safeError(error); }
}

export async function updateLeadStatusAction(formData: FormData): Promise<LeadActionResult> {
  try {
    const ctx = await context("lead.update");
    const parsed = updateLeadStatusSchema.parse({ leadId: formData.get("leadId"), status: formData.get("status") });
    await updateLeadStatus(ctx, parsed.leadId, parsed.status);
    revalidate(parsed.leadId);
    return { success: true, message: "Lead status updated." };
  } catch (error) { return safeError(error); }
}

export async function convertLeadToCustomerAction(formData: FormData): Promise<LeadActionResult<{ customerId: string }>> {
  try {
    const ctx = await context("lead.convert");
    const parsed = convertLeadToCustomerSchema.parse({ leadId: formData.get("leadId") });
    const customer = await convertLeadToCustomer(ctx, parsed.leadId);
    revalidate(parsed.leadId);
    return { success: true, message: "Lead converted to customer.", data: { customerId: customer.id } };
  } catch (error) { return safeError(error); }
}

export async function convertLeadToBookingAction(formData: FormData): Promise<LeadActionResult<{ bookingId: string }>> {
  try {
    const ctx = await context("lead.convert");
    const parsed = convertLeadToBookingSchema.parse({ leadId: formData.get("leadId"), packageId: formData.get("packageId") || undefined });
    const booking = await convertLeadToBooking(ctx, parsed.leadId, parsed.packageId || null);
    revalidate(parsed.leadId);
    return { success: true, message: "Booking inquiry created.", data: { bookingId: booking.id } };
  } catch (error) { return safeError(error); }
}

export async function createLeadFollowUpAction(formData: FormData): Promise<LeadActionResult> {
  try {
    const ctx = await context("lead.update");
    const parsed = createLeadFollowUpSchema.parse({ leadId: formData.get("leadId"), assignedToId: formData.get("assignedToId") || undefined, title: formData.get("title"), notes: formData.get("notes") || undefined, followUpAt: formData.get("followUpAt") });
    await createLeadFollowUp(ctx, parsed.leadId, parsed);
    revalidate(parsed.leadId);
    return { success: true, message: "Follow-up scheduled." };
  } catch (error) { return safeError(error); }
}

export async function completeLeadFollowUpAction(formData: FormData): Promise<LeadActionResult> {
  try {
    const ctx = await context("lead.update");
    const parsed = completeLeadFollowUpSchema.parse({ followUpId: formData.get("followUpId"), leadId: formData.get("leadId") });
    await completeLeadFollowUp(ctx, parsed.followUpId);
    revalidate(parsed.leadId);
    return { success: true, message: "Follow-up completed." };
  } catch (error) { return safeError(error); }
}

export async function createLeadNoteAction(formData: FormData): Promise<LeadActionResult> {
  try {
    const ctx = await context("lead.update");
    const parsed = createLeadNoteSchema.parse({ leadId: formData.get("leadId"), note: formData.get("note") });
    await createLeadNote(ctx, parsed.leadId, parsed.note);
    revalidate(parsed.leadId);
    return { success: true, message: "Note added." };
  } catch (error) { return safeError(error); }
}

export async function exportLeadsAction(formData: FormData): Promise<LeadActionResult<{ csv: string }>> {
  try {
    const ctx = await context("lead.export");
    const parsed = exportLeadsSchema.parse(values(formData, ["search", "status", "source", "assignedTo", "destination", "travelFrom", "travelTo", "followUpFrom", "followUpTo", "overdue", "page", "pageSize", "sortBy", "sortDir"]));
    const csv = await exportLeads(ctx, parsed);
    return { success: true, message: "Leads exported.", data: { csv } };
  } catch (error) { return safeError(error); }
}

export async function sendLeadPackageGmailAction(formData: FormData): Promise<LeadActionResult> {
  try {
    const ctx = await context("gmail.send");
    const parsed = sendLeadPackageGmailSchema.parse({ leadId: formData.get("leadId"), packageId: formData.get("packageId") || undefined });
    await sendLeadPackageGmail(ctx, parsed.leadId, parsed.packageId || null);
    revalidate(parsed.leadId);
    return { success: true, message: "Email package message queued." };
  } catch (error) { return safeError(error); }
}

export async function sendLeadPackageWhatsappAction(formData: FormData): Promise<LeadActionResult> {
  return sendLeadPackageGmailAction(formData);
}
