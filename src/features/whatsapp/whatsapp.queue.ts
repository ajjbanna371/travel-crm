import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { whatsappLogs, whatsappTemplates } from "@/db/schema";
import { getWhatsappConnection } from "./whatsapp.service";
import { sendWhatsappWebMessage } from "./whatsapp-web-session";

type QueueWhatsAppPayload = { agencyId: string; toNumber: string; message: string; whatsappLogId?: string; userId?: string };
type QueueWhatsAppResult = { jobLogId: string; jobId: string | null; mode: string };

export async function queueWhatsAppText(payload: QueueWhatsAppPayload): Promise<QueueWhatsAppResult> {
  const logId = payload.whatsappLogId ?? await createQueuedLog(payload.agencyId, payload.toNumber, payload.message);
  const result = await sendQueuedMessage({ ...payload, whatsappLogId: logId });
  return { jobLogId: logId, jobId: null, mode: result.mode };
}

export async function queueWhatsAppTemplate(payload: { agencyId: string; toNumber: string; templateId: string; variables?: Record<string, string>; userId?: string }): Promise<QueueWhatsAppResult> {
  const [template] = await db.select().from(whatsappTemplates).where(and(eq(whatsappTemplates.id, payload.templateId), eq(whatsappTemplates.agencyId, payload.agencyId))).limit(1);
  if (!template) throw new Error("WhatsApp template not found for agency.");
  const message = template.body;
  const logId = await createQueuedLog(payload.agencyId, payload.toNumber, message);
  const result = await sendQueuedMessage({ ...payload, whatsappLogId: logId, message });
  return { jobLogId: logId, jobId: null, mode: result.mode };
}

export async function queueWhatsAppDocument(payload: { agencyId: string; toNumber: string; message: string; documentUrl: string; userId?: string }): Promise<QueueWhatsAppResult> {
  const logId = await createQueuedLog(payload.agencyId, payload.toNumber, payload.message);
  const result = await sendQueuedMessage({ ...payload, whatsappLogId: logId });
  return { jobLogId: logId, jobId: null, mode: result.mode };
}

export async function sendWhatsAppJob(payload: Record<string, unknown>) {
  const agencyId = String(payload.agencyId ?? "");
  const toNumber = String(payload.toNumber ?? "");
  if (!agencyId || !toNumber) throw new Error("agencyId and toNumber are required.");

  let message = String(payload.message ?? "");
  let templateId: string | null = null;
  if (payload.templateId) {
    templateId = String(payload.templateId);
    const [template] = await db.select().from(whatsappTemplates).where(and(eq(whatsappTemplates.id, templateId), eq(whatsappTemplates.agencyId, agencyId))).limit(1);
    if (!template) throw new Error("WhatsApp template not found for agency.");
    message = template.body;
  }
  if (!message) throw new Error("WhatsApp message is required.");

  const whatsappLogId = payload.whatsappLogId ? String(payload.whatsappLogId) : await createQueuedLog(agencyId, toNumber, message, templateId);
  const result = await sendQueuedMessage({ agencyId, userId: String(payload.userId ?? "system"), toNumber, message, whatsappLogId });
  return { whatsappLogId, status: result.status, providerMessageId: result.providerMessageId ?? null };
}

async function createQueuedLog(agencyId: string, toNumber: string, message: string, templateId?: string | null) {
  const [log] = await db
    .insert(whatsappLogs)
    .values({
      agencyId,
      toNumber,
      templateId: templateId ?? null,
      message,
      status: "QUEUED"
    })
    .returning();
  return log.id;
}

async function sendQueuedMessage(payload: QueueWhatsAppPayload): Promise<{ status: "SENT" | "QUEUED"; providerMessageId: string | null; mode: "direct" | "queued" }> {
  const connection = await getWhatsappConnection({ agencyId: payload.agencyId, userId: payload.userId ?? "system" });
  if (connection?.status !== "CONNECTED") {
    return { status: "QUEUED", providerMessageId: null, mode: "queued" };
  }

  const result = await sendWhatsappWebMessage({ agencyId: payload.agencyId, userId: payload.userId ?? "system" }, payload.toNumber, payload.message, payload.whatsappLogId);
  return { status: "SENT", providerMessageId: result.providerMessageId ?? null, mode: "direct" };
}

export async function flushQueuedWhatsAppMessages(agencyId: string, userId = "system") {
  const queued = await db
    .select({ id: whatsappLogs.id, toNumber: whatsappLogs.toNumber, message: whatsappLogs.message })
    .from(whatsappLogs)
    .where(and(eq(whatsappLogs.agencyId, agencyId), eq(whatsappLogs.status, "QUEUED")))
    .orderBy(desc(whatsappLogs.createdAt))
    .limit(20);

  let sent = 0;
  for (const log of queued) {
    try {
      await sendWhatsappWebMessage({ agencyId, userId }, log.toNumber, log.message, log.id);
      sent += 1;
    } catch {
      break;
    }
  }
  return { queued: queued.length, sent };
}
