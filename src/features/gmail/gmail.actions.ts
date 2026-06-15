"use server";

import { revalidatePath } from "next/cache";
import { requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";
import { createGmailTemplate, deleteGmailTemplate, disconnectGmail, saveGmailConnection, sendBulkGmailMessages, sendGmailMessage } from "./gmail.service";
import { deleteGmailTemplateSchema, gmailConnectionSchema, gmailTemplateSchema, sendBulkGmailSchema, sendGmailSchema } from "./gmail.schema";

export type GmailActionResult = {
  success: boolean;
  message?: string;
  error?: string;
};

async function context(permission: string) {
  const tenant = await requireTenant();
  await requirePermission(permission);
  return { agencyId: tenant.agencyId, userId: tenant.userId };
}

function values(formData: FormData, keys: string[]) {
  return Object.fromEntries(keys.map((key) => [key, formData.get(key) || undefined]));
}

function revalidate() {
  revalidatePath("/agency/gmail");
}

function safeError(error: unknown): GmailActionResult {
  if (error instanceof Error && /gmail_(connections|logs|templates)/i.test(error.message)) {
    return { success: false, error: "Gmail storage is not ready. Run database migrations first." };
  }
  return { success: false, error: error instanceof Error ? error.message : "Something went wrong." };
}

export async function saveGmailConnectionAction(formData: FormData): Promise<GmailActionResult> {
  try {
    const ctx = await context("gmail.settings");
    const parsed = gmailConnectionSchema.parse(values(formData, ["senderName", "senderEmail", "appPassword", "smtpHost", "smtpPort"]));
    await saveGmailConnection(ctx, parsed);
    revalidate();
    return { success: true, message: "Gmail settings saved." };
  } catch (error) {
    return safeError(error);
  }
}

export async function disconnectGmailAction(): Promise<GmailActionResult> {
  try {
    const ctx = await context("gmail.settings");
    await disconnectGmail(ctx);
    revalidate();
    return { success: true, message: "Gmail disconnected." };
  } catch (error) {
    return safeError(error);
  }
}

export async function sendGmailMessageAction(formData: FormData): Promise<GmailActionResult> {
  try {
    const ctx = await context("gmail.send");
    const parsed = sendGmailSchema.parse(values(formData, ["toEmail", "cc", "bcc", "subject", "body", "templateId"]));
    await sendGmailMessage(ctx, parsed);
    revalidate();
    return { success: true, message: "Email sent." };
  } catch (error) {
    return safeError(error);
  }
}

export async function sendBulkGmailMessageAction(formData: FormData): Promise<GmailActionResult> {
  try {
    const ctx = await context("gmail.send");
    const parsed = sendBulkGmailSchema.parse(values(formData, ["recipientEmails", "cc", "bcc", "subject", "body", "templateId"]));
    const result = await sendBulkGmailMessages(ctx, parsed);
    revalidate();
    return { success: true, message: result.failed ? `Sent ${result.sent} emails. ${result.failed} failed.` : `Sent ${result.sent} emails.` };
  } catch (error) {
    return safeError(error);
  }
}

export async function createGmailTemplateAction(formData: FormData): Promise<GmailActionResult> {
  try {
    const ctx = await context("gmail.template");
    const parsed = gmailTemplateSchema.parse(values(formData, ["name", "subject", "body"]));
    await createGmailTemplate(ctx, parsed);
    revalidate();
    return { success: true, message: "Gmail template created." };
  } catch (error) {
    return safeError(error);
  }
}

export async function deleteGmailTemplateAction(formData: FormData): Promise<GmailActionResult> {
  try {
    const ctx = await context("gmail.template");
    const parsed = deleteGmailTemplateSchema.parse({ templateId: formData.get("templateId") });
    await deleteGmailTemplate(ctx, parsed.templateId);
    revalidate();
    return { success: true, message: "Gmail template deleted." };
  } catch (error) {
    return safeError(error);
  }
}
