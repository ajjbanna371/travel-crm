import { and, desc, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { customItineraries, customers, leads, notifications, packages, whatsappConnections, whatsappLogs, whatsappTemplates } from "@/db/schema";
import type { ConnectWhatsappInput } from "./whatsapp.schema";

export type WhatsappContext = {
  agencyId: string;
  userId: string;
};

export async function getWhatsappConnection(context: WhatsappContext) {
  try {
    const [connection] = await db
      .select()
      .from(whatsappConnections)
      .where(eq(whatsappConnections.agencyId, context.agencyId))
      .limit(1);
    return connection ?? null;
  } catch (error) {
    if (error instanceof Error && /whatsapp_connections/i.test(error.message)) return null;
    throw error;
  }
}

export async function connectWhatsapp(context: WhatsappContext, input: ConnectWhatsappInput) {
  const existing = await getWhatsappConnection(context);
  const sessionId = `qr-${context.agencyId.slice(0, 8)}-${Date.now()}`;
  if (existing) {
    const [connection] = await db
      .update(whatsappConnections)
      .set({
        businessName: "WhatsApp Inbox",
        phoneNumber: "Connected",
        phoneNumberId: sessionId,
        businessAccountId: null,
        accessToken: input.qrToken,
        webhookVerifyToken: null,
        status: "CONNECTED",
        connectedAt: new Date(),
        disconnectedAt: null,
        updatedAt: new Date()
      })
      .where(and(eq(whatsappConnections.id, existing.id), eq(whatsappConnections.agencyId, context.agencyId)))
      .returning();
    return connection;
  }

  const [connection] = await db
    .insert(whatsappConnections)
    .values({
      agencyId: context.agencyId,
      businessName: "WhatsApp Inbox",
      phoneNumber: "Connected",
      phoneNumberId: sessionId,
      businessAccountId: null,
      accessToken: input.qrToken,
      webhookVerifyToken: null,
      status: "CONNECTED"
    })
    .returning();
  return connection;
}

export async function disconnectWhatsapp(context: WhatsappContext) {
  const [connection] = await db
    .update(whatsappConnections)
    .set({ status: "DISCONNECTED", disconnectedAt: new Date(), updatedAt: new Date() })
    .where(eq(whatsappConnections.agencyId, context.agencyId))
    .returning();
  return connection ?? null;
}

export type WhatsappWorkspace = Awaited<ReturnType<typeof getWhatsappWorkspace>>;

export async function getWhatsappWorkspace(context: WhatsappContext) {
  const [customerRows, leadRows, logRows, templateRows, packageRows, itineraryRows, notificationRows] = await Promise.all([
    db
      .select({
        id: customers.id,
        name: customers.name,
        mobile: customers.mobile,
        whatsapp: customers.whatsapp,
        createdAt: customers.createdAt
      })
      .from(customers)
      .where(and(eq(customers.agencyId, context.agencyId), isNull(customers.deletedAt)))
      .orderBy(desc(customers.createdAt))
      .limit(40),
    db
      .select({
        id: leads.id,
        name: leads.name,
        phone: leads.phone,
        whatsapp: leads.whatsapp,
        destination: leads.destination,
        createdAt: leads.createdAt
      })
      .from(leads)
      .where(and(eq(leads.agencyId, context.agencyId), isNull(leads.deletedAt)))
      .orderBy(desc(leads.createdAt))
      .limit(40),
    db
      .select({
        id: whatsappLogs.id,
        toNumber: whatsappLogs.toNumber,
        message: whatsappLogs.message,
        status: whatsappLogs.status,
        providerMessageId: whatsappLogs.providerMessageId,
        errorMessage: whatsappLogs.errorMessage,
        sentAt: whatsappLogs.sentAt,
        deliveredAt: whatsappLogs.deliveredAt,
        readAt: whatsappLogs.readAt,
        createdAt: whatsappLogs.createdAt
      })
      .from(whatsappLogs)
      .where(eq(whatsappLogs.agencyId, context.agencyId))
      .orderBy(desc(whatsappLogs.createdAt))
      .limit(60),
    db
      .select({
        id: whatsappTemplates.id,
        name: whatsappTemplates.name,
        body: whatsappTemplates.body,
        language: whatsappTemplates.language
      })
      .from(whatsappTemplates)
      .where(and(eq(whatsappTemplates.agencyId, context.agencyId), eq(whatsappTemplates.isActive, true)))
      .orderBy(desc(whatsappTemplates.updatedAt))
      .limit(50),
    db
      .select({
        id: packages.id,
        title: packages.title,
        destination: packages.destination,
        duration: packages.duration,
        finalPrice: packages.finalPrice,
        startingPrice: packages.startingPrice,
        status: packages.status
      })
      .from(packages)
      .where(and(eq(packages.agencyId, context.agencyId), isNull(packages.deletedAt)))
      .orderBy(desc(packages.updatedAt))
      .limit(25),
    db
      .select({
        id: customItineraries.id,
        title: customItineraries.title,
        duration: customItineraries.duration,
        destinationCovered: customItineraries.destinationCovered,
        status: customItineraries.status
      })
      .from(customItineraries)
      .where(and(eq(customItineraries.agencyId, context.agencyId), isNull(customItineraries.deletedAt)))
      .orderBy(desc(customItineraries.updatedAt))
      .limit(25),
    db
      .select({
        id: notifications.id,
        title: notifications.title,
        message: notifications.message,
        type: notifications.type,
        isRead: notifications.isRead,
        createdAt: notifications.createdAt
      })
      .from(notifications)
      .where(eq(notifications.agencyId, context.agencyId))
      .orderBy(desc(notifications.createdAt))
      .limit(10)
  ]);

  return {
    contacts: buildContacts(customerRows, leadRows, logRows),
    logs: logRows.reverse().map((row) => ({
      ...row,
      createdAt: row.createdAt.toISOString(),
      sentAt: row.sentAt?.toISOString() ?? null,
      deliveredAt: row.deliveredAt?.toISOString() ?? null,
      readAt: row.readAt?.toISOString() ?? null
    })),
    templates: templateRows,
    packages: packageRows.map((row) => ({
      ...row,
      finalPrice: row.finalPrice ? String(row.finalPrice) : null,
      startingPrice: String(row.startingPrice)
    })),
    itineraries: itineraryRows,
    notifications: notificationRows.map((row) => ({ ...row, createdAt: row.createdAt.toISOString() }))
  };
}

function buildContacts(
  customerRows: Array<{ id: string; name: string; mobile: string; whatsapp: string | null; createdAt: Date }>,
  leadRows: Array<{ id: string; name: string; phone: string; whatsapp: string | null; destination: string | null; createdAt: Date }>,
  logRows: Array<{ toNumber: string; createdAt: Date }>
) {
  const contacts = new Map<string, { id: string; name: string; number: string; source: "Customer" | "Lead" | "Chat"; detail?: string; lastAt: string }>();

  for (const row of customerRows) {
    const number = normalizePhone(row.whatsapp || row.mobile);
    if (!number) continue;
    contacts.set(number, { id: row.id, name: row.name, number, source: "Customer", lastAt: row.createdAt.toISOString() });
  }

  for (const row of leadRows) {
    const number = normalizePhone(row.whatsapp || row.phone);
    if (!number || contacts.has(number)) continue;
    contacts.set(number, { id: row.id, name: row.name, number, source: "Lead", detail: row.destination ?? undefined, lastAt: row.createdAt.toISOString() });
  }

  for (const row of logRows) {
    const number = normalizePhone(row.toNumber);
    if (!number) continue;
    const existing = contacts.get(number);
    if (existing) {
      if (new Date(row.createdAt).getTime() > new Date(existing.lastAt).getTime()) existing.lastAt = row.createdAt.toISOString();
    } else {
      contacts.set(number, { id: `chat-${number}`, name: number, number, source: "Chat", lastAt: row.createdAt.toISOString() });
    }
  }

  return [...contacts.values()].sort((a, b) => new Date(b.lastAt).getTime() - new Date(a.lastAt).getTime());
}

function normalizePhone(value: string | null | undefined) {
  return value?.replace(/\D/g, "") ?? "";
}
