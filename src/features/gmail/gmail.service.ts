import { and, desc, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { customers, gmailConnections, gmailLogs, gmailTemplates, leads } from "@/db/schema";
import type { GmailConnectionInput, GmailTemplateInput, SendBulkGmailInput, SendGmailInput } from "./gmail.schema";
import { sendGmailSmtp } from "./gmail.smtp";

export type GmailContext = {
  agencyId: string;
  userId: string;
};

export async function getGmailConnection(context: GmailContext) {
  const [connection] = await db.select().from(gmailConnections).where(eq(gmailConnections.agencyId, context.agencyId)).limit(1);
  return connection ?? null;
}

export async function saveGmailConnection(context: GmailContext, input: GmailConnectionInput) {
  const existing = await getGmailConnection(context);
  if (existing) {
    const [connection] = await db
      .update(gmailConnections)
      .set({
        senderName: input.senderName,
        senderEmail: input.senderEmail,
        appPassword: input.appPassword,
        smtpHost: input.smtpHost,
        smtpPort: input.smtpPort,
        status: "CONNECTED",
        connectedAt: new Date(),
        disconnectedAt: null,
        updatedAt: new Date()
      })
      .where(and(eq(gmailConnections.id, existing.id), eq(gmailConnections.agencyId, context.agencyId)))
      .returning();
    return connection;
  }

  const [connection] = await db
    .insert(gmailConnections)
    .values({
      agencyId: context.agencyId,
      senderName: input.senderName,
      senderEmail: input.senderEmail,
      appPassword: input.appPassword,
      smtpHost: input.smtpHost,
      smtpPort: input.smtpPort,
      status: "CONNECTED"
    })
    .returning();
  return connection;
}

export async function disconnectGmail(context: GmailContext) {
  const [connection] = await db
    .update(gmailConnections)
    .set({ status: "DISCONNECTED", disconnectedAt: new Date(), updatedAt: new Date() })
    .where(eq(gmailConnections.agencyId, context.agencyId))
    .returning();
  return connection ?? null;
}

export type GmailWorkspace = Awaited<ReturnType<typeof getGmailWorkspace>>;

export async function getGmailWorkspace(context: GmailContext) {
  const [connection, customerRows, leadRows, templateRows, logRows] = await Promise.all([
    getGmailConnection(context),
    db
      .select({ id: customers.id, name: customers.name, email: customers.email, mobile: customers.mobile, createdAt: customers.createdAt })
      .from(customers)
      .where(and(eq(customers.agencyId, context.agencyId), isNull(customers.deletedAt)))
      .orderBy(desc(customers.createdAt))
      .limit(150),
    db
      .select({ id: leads.id, name: leads.name, email: leads.email, phone: leads.phone, destination: leads.destination, createdAt: leads.createdAt })
      .from(leads)
      .where(and(eq(leads.agencyId, context.agencyId), isNull(leads.deletedAt)))
      .orderBy(desc(leads.createdAt))
      .limit(150),
    db
      .select({ id: gmailTemplates.id, name: gmailTemplates.name, subject: gmailTemplates.subject, body: gmailTemplates.body, updatedAt: gmailTemplates.updatedAt })
      .from(gmailTemplates)
      .where(and(eq(gmailTemplates.agencyId, context.agencyId), eq(gmailTemplates.isActive, true)))
      .orderBy(desc(gmailTemplates.updatedAt))
      .limit(50),
    db
      .select({
        id: gmailLogs.id,
        toEmail: gmailLogs.toEmail,
        cc: gmailLogs.cc,
        bcc: gmailLogs.bcc,
        subject: gmailLogs.subject,
        body: gmailLogs.body,
        status: gmailLogs.status,
        providerMessageId: gmailLogs.providerMessageId,
        errorMessage: gmailLogs.errorMessage,
        sentAt: gmailLogs.sentAt,
        createdAt: gmailLogs.createdAt
      })
      .from(gmailLogs)
      .where(eq(gmailLogs.agencyId, context.agencyId))
      .orderBy(desc(gmailLogs.createdAt))
      .limit(250)
  ]);

  return {
    connection: connection ? {
      ...maskConnection(connection),
      connectedAt: connection.connectedAt.toISOString(),
      disconnectedAt: connection.disconnectedAt?.toISOString() ?? null,
      createdAt: connection.createdAt.toISOString(),
      updatedAt: connection.updatedAt.toISOString()
    } : null,
    recipients: buildRecipients(customerRows, leadRows, logRows),
    templates: templateRows.map((row) => ({ ...row, updatedAt: row.updatedAt.toISOString() })),
    logs: logRows.map((row) => ({
      ...row,
      createdAt: row.createdAt.toISOString(),
      sentAt: row.sentAt?.toISOString() ?? null
    }))
  };
}

export async function createGmailTemplate(context: GmailContext, input: GmailTemplateInput) {
  const [template] = await db
    .insert(gmailTemplates)
    .values({ agencyId: context.agencyId, name: input.name, subject: input.subject, body: input.body })
    .returning();
  return template;
}

export async function deleteGmailTemplate(context: GmailContext, templateId: string) {
  const [template] = await db
    .update(gmailTemplates)
    .set({ isActive: false, updatedAt: new Date() })
    .where(and(eq(gmailTemplates.id, templateId), eq(gmailTemplates.agencyId, context.agencyId)))
    .returning();

  if (!template) throw new Error("Gmail template not found.");
  return template;
}

export async function sendGmailMessage(context: GmailContext, input: SendGmailInput) {
  const connection = await getGmailConnection(context);
  if (!connection || connection.status !== "CONNECTED") throw new Error("Connect Gmail before sending email.");

  return sendLoggedGmail(context, connection, input);
}

export async function sendBulkGmailMessages(context: GmailContext, input: SendBulkGmailInput) {
  const connection = await getGmailConnection(context);
  if (!connection || connection.status !== "CONNECTED") throw new Error("Connect Gmail before sending bulk email.");

  const results = { sent: 0, failed: 0 };

  for (const toEmail of input.recipientEmails) {
    try {
      await sendLoggedGmail(context, connection, { ...input, toEmail });
      results.sent += 1;
    } catch {
      results.failed += 1;
    }
  }

  if (results.sent === 0) throw new Error("Bulk email failed for every selected recipient.");
  return results;
}

async function sendLoggedGmail(
  context: GmailContext,
  connection: NonNullable<Awaited<ReturnType<typeof getGmailConnection>>>,
  input: SendGmailInput
) {
  const [log] = await db
    .insert(gmailLogs)
    .values({
      agencyId: context.agencyId,
      templateId: input.templateId || null,
      toEmail: input.toEmail,
      cc: input.cc || null,
      bcc: input.bcc || null,
      subject: input.subject,
      body: input.body,
      status: "QUEUED"
    })
    .returning();

  try {
    const result = await sendGmailSmtp({
      host: connection.smtpHost,
      port: connection.smtpPort,
      username: connection.senderEmail,
      password: connection.appPassword,
      fromName: connection.senderName,
      fromEmail: connection.senderEmail,
      to: [input.toEmail],
      cc: splitEmails(input.cc),
      bcc: splitEmails(input.bcc),
      subject: input.subject,
      body: input.body
    });

    const [sent] = await db
      .update(gmailLogs)
      .set({ status: "SENT", providerMessageId: result.messageId, sentAt: new Date(), updatedAt: new Date() })
      .where(and(eq(gmailLogs.id, log.id), eq(gmailLogs.agencyId, context.agencyId)))
      .returning();
    return sent;
  } catch (error) {
    await db
      .update(gmailLogs)
      .set({ status: "FAILED", errorMessage: error instanceof Error ? error.message.slice(0, 255) : "SMTP send failed.", updatedAt: new Date() })
      .where(and(eq(gmailLogs.id, log.id), eq(gmailLogs.agencyId, context.agencyId)));
    throw error;
  }
}

function buildRecipients(
  customerRows: Array<{ id: string; name: string; email: string | null; mobile: string; createdAt: Date }>,
  leadRows: Array<{ id: string; name: string; email: string | null; phone: string; destination: string | null; createdAt: Date }>,
  logRows: Array<{ toEmail: string; createdAt: Date }>
) {
  const recipients = new Map<string, { id: string; name: string; email: string; source: "Customer" | "Lead" | "Log"; detail?: string; lastAt: string }>();

  for (const row of customerRows) {
    if (!row.email) continue;
    recipients.set(row.email.toLowerCase(), { id: row.id, name: row.name, email: row.email, source: "Customer", detail: row.mobile, lastAt: row.createdAt.toISOString() });
  }

  for (const row of leadRows) {
    if (!row.email || recipients.has(row.email.toLowerCase())) continue;
    recipients.set(row.email.toLowerCase(), { id: row.id, name: row.name, email: row.email, source: "Lead", detail: row.destination ?? row.phone, lastAt: row.createdAt.toISOString() });
  }

  for (const row of logRows) {
    const email = row.toEmail.toLowerCase();
    const existing = recipients.get(email);
    if (existing) {
      if (row.createdAt.getTime() > new Date(existing.lastAt).getTime()) existing.lastAt = row.createdAt.toISOString();
    } else {
      recipients.set(email, { id: `log-${email}`, name: row.toEmail, email: row.toEmail, source: "Log", lastAt: row.createdAt.toISOString() });
    }
  }

  return [...recipients.values()].sort((a, b) => new Date(b.lastAt).getTime() - new Date(a.lastAt).getTime());
}

function maskConnection<T extends { appPassword: string }>(connection: T) {
  return { ...connection, appPassword: "********" };
}

function splitEmails(value: string | undefined) {
  if (!value) return [];
  return value.split(",").map((item) => item.trim()).filter(Boolean);
}
