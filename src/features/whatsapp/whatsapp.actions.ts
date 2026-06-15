"use server";

import { revalidatePath } from "next/cache";
import { requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";
import { queueWhatsAppText } from "./whatsapp.queue";
import { requestWhatsappSessionDisconnect, requestWhatsappSessionStart } from "./whatsapp-web-session";

export type WhatsappActionResult = {
  success: boolean;
  message?: string;
  error?: string;
};

async function context(permission: string) {
  const tenant = await requireTenant();
  await requirePermission(permission);
  return { agencyId: tenant.agencyId, userId: tenant.userId };
}

function safeError(error: unknown): WhatsappActionResult {
  if (error instanceof Error && /whatsapp_connections/i.test(error.message)) {
    return { success: false, error: "WhatsApp storage is not ready. Run database migrations first." };
  }
  return { success: false, error: error instanceof Error ? error.message : "Something went wrong." };
}

function revalidate() {
  revalidatePath("/agency/whatsapp");
  revalidatePath("/agency/dashboard/whatsapp");
}

export async function connectWhatsappAction(formData: FormData): Promise<WhatsappActionResult> {
  try {
    const ctx = await context("whatsapp.template");
    await requestWhatsappSessionStart(ctx);
    revalidate();
    return { success: true, message: "WhatsApp inbox connected." };
  } catch (error) {
    return safeError(error);
  }
}

export async function disconnectWhatsappAction(): Promise<WhatsappActionResult> {
  try {
    const ctx = await context("whatsapp.template");
    await requestWhatsappSessionDisconnect(ctx);
    revalidate();
    return { success: true, message: "WhatsApp disconnected." };
  } catch (error) {
    return safeError(error);
  }
}

export async function sendWhatsappMessageAction(formData: FormData): Promise<WhatsappActionResult> {
  try {
    const ctx = await context("whatsapp.send");
    const toNumber = String(formData.get("toNumber") ?? "").replace(/\D/g, "");
    const message = String(formData.get("message") ?? "").trim();

    if (!toNumber) return { success: false, error: "Select or enter a WhatsApp number." };
    if (!message) return { success: false, error: "Message cannot be empty." };

    const result = await queueWhatsAppText({ agencyId: ctx.agencyId, userId: ctx.userId, toNumber, message });
    revalidate();
    return { success: true, message: result.mode === "direct" ? "Message recorded and marked sent." : "Message queued for later sending." };
  } catch (error) {
    return safeError(error);
  }
}
