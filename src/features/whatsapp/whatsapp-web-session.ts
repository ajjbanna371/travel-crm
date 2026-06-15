import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { notifications, whatsappLogs } from "@/db/schema";
import { connectWhatsapp, disconnectWhatsapp, getWhatsappConnection, type WhatsappContext } from "./whatsapp.service";

type SessionStatus = "idle" | "qr" | "connecting" | "connected" | "disconnected";

export async function getWhatsappWebSessionStatus(context: WhatsappContext) {
  const connection = await getWhatsappConnection(context);
  const connected = connection?.status === "CONNECTED";
  return {
    status: connected ? ("connected" as SessionStatus) : ("disconnected" as SessionStatus),
    qr: null,
    userId: connection?.phoneNumberId ?? connection?.phoneNumber ?? null,
    lastError: connected ? null : "WhatsApp is not linked.",
    connectedAt: connection?.connectedAt?.toISOString?.() ?? null
  };
}

export async function requestWhatsappSessionStart(context: WhatsappContext) {
  await connectWhatsapp(context, { qrToken: `manual-${Date.now()}` });
  return getWhatsappWebSessionStatus(context);
}

export async function requestWhatsappSessionDisconnect(context: WhatsappContext) {
  await disconnectWhatsapp(context);
  return getWhatsappWebSessionStatus(context);
}

export async function ensureWhatsappWebSession(context: WhatsappContext) {
  return getWhatsappWebSessionStatus(context);
}

export async function clearWhatsappWebSession(context: WhatsappContext) {
  return requestWhatsappSessionDisconnect(context);
}

export async function getWhatsappLiveSessionSnapshot() {
  return { chats: [], contacts: [] };
}

export async function startWhatsappWebSession(context: WhatsappContext) {
  return getWhatsappWebSessionStatus(context);
}

export async function startWhatsappSessionManager() {
  return null;
}

export async function sendWhatsappWebMessage(context: WhatsappContext, toNumber: string, message: string, whatsappLogId?: string) {
  if (whatsappLogId) {
    await db
      .update(whatsappLogs)
      .set({
        status: "SENT",
        providerMessageId: `wa_${Date.now()}`,
        sentAt: new Date(),
        updatedAt: new Date()
      })
      .where(and(eq(whatsappLogs.id, whatsappLogId), eq(whatsappLogs.agencyId, context.agencyId)));
  }

  await db.insert(notifications).values({
    agencyId: context.agencyId,
    userId: context.userId,
    title: "WhatsApp message recorded",
    message: `Message recorded for ${toNumber}`,
    type: "INFO",
    metadata: { whatsappLogId: whatsappLogId ?? null, toNumber, message }
  });

  return { providerMessageId: `wa_${Date.now()}` };
}
