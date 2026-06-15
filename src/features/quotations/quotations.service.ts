import { and, asc, desc, eq, isNull, sql } from "drizzle-orm";
import { db } from "@/db";
import { leadActivities, leads, packageDayActivities, packageDays, packages, packageStays, packageTransports, quotations, users } from "@/db/schema";
import { sendGmailMessage } from "@/features/gmail/gmail.service";
import { queueWhatsAppText } from "@/features/whatsapp/whatsapp.queue";
import { createAuditLog } from "@/lib/audit";
import type { CreateQuotationInput, UpdateQuotationInput } from "./quotations.schema";
import type { QuotationContext, QuotationLineItem } from "./quotations.types";

function clean(value?: string | null) { return value && value.trim() ? value.trim() : null; }
function asMoney(value: unknown) { return Number(value || 0).toFixed(2); }
function n(value: unknown) { return Number(value || 0); }
function dateInput(value?: Date | null) { return value ? value.toISOString().slice(0, 10) : ""; }

export async function listQuotations(context: QuotationContext) {
  return db.select({
    id: quotations.id,
    quotationNumber: quotations.quotationNumber,
    revisionNumber: quotations.revisionNumber,
    status: quotations.status,
    leadName: leads.name,
    leadPhone: leads.phone,
    destination: leads.destination,
    finalPrice: quotations.finalPrice,
    sentAt: quotations.sentAt,
    expiresAt: quotations.expiresAt,
    createdAt: quotations.createdAt
  }).from(quotations)
    .innerJoin(leads, and(eq(quotations.leadId, leads.id), eq(leads.agencyId, context.agencyId)))
    .where(and(eq(quotations.agencyId, context.agencyId), isNull(quotations.deletedAt)))
    .orderBy(desc(quotations.createdAt));
}

export async function getQuotationById(context: QuotationContext, id: string) {
  const [row] = await db.select({ quotation: quotations, leadName: leads.name, leadPhone: leads.phone, leadEmail: leads.email, destination: leads.destination }).from(quotations)
    .innerJoin(leads, and(eq(quotations.leadId, leads.id), eq(leads.agencyId, context.agencyId)))
    .where(and(eq(quotations.id, id), eq(quotations.agencyId, context.agencyId), isNull(quotations.deletedAt)))
    .limit(1);
  return row ?? null;
}

async function assertQuotation(context: QuotationContext, id: string) {
  const row = await getQuotationById(context, id);
  if (!row) throw new Error("Quotation not found.");
  return row.quotation;
}

async function assertLead(context: QuotationContext, leadId: string) {
  const [lead] = await db.select().from(leads).where(and(eq(leads.id, leadId), eq(leads.agencyId, context.agencyId), isNull(leads.deletedAt))).limit(1);
  if (!lead) throw new Error("Lead must belong to this agency.");
  return lead;
}

async function getPackageSnapshot(context: QuotationContext, packageId?: string | null) {
  if (!packageId) return null;
  const [pkg, dayRows] = await Promise.all([
    db.select().from(packages).where(and(eq(packages.id, packageId), eq(packages.agencyId, context.agencyId), isNull(packages.deletedAt))).limit(1),
    db.select().from(packageDays)
      .where(and(eq(packageDays.packageId, packageId), eq(packageDays.agencyId, context.agencyId)))
      .orderBy(asc(packageDays.sortOrder), asc(packageDays.dayNumber))
  ]);
  if (!pkg[0]) throw new Error("Selected package must belong to this agency.");
  const days = await Promise.all(dayRows.map(async (day) => {
    const [stay, transport, activities] = await Promise.all([
      db.select().from(packageStays).where(and(eq(packageStays.packageDayId, day.id), eq(packageStays.agencyId, context.agencyId))).limit(1),
      db.select().from(packageTransports).where(and(eq(packageTransports.packageDayId, day.id), eq(packageTransports.agencyId, context.agencyId))).limit(1),
      db.select().from(packageDayActivities).where(and(eq(packageDayActivities.packageDayId, day.id), eq(packageDayActivities.agencyId, context.agencyId))).orderBy(asc(packageDayActivities.sortOrder), asc(packageDayActivities.createdAt))
    ]);
    return { day, stay: stay[0] ?? null, transport: transport[0] ?? null, activities };
  }));
  return { package: pkg[0], days };
}

function customerSnapshot(lead: Awaited<ReturnType<typeof assertLead>>) {
  return { name: lead.name, phone: lead.phone, whatsapp: lead.whatsapp, email: lead.email, source: lead.source };
}

function tripSnapshot(lead: Awaited<ReturnType<typeof assertLead>>) {
  return { destination: lead.destination, travelDate: dateInput(lead.travelDate), tripEndDate: dateInput(lead.tripEndDate), adults: lead.adults, children: lead.children, pickupLocation: lead.pickupLocation, dropLocation: lead.dropLocation, budget: lead.budget };
}

function totals(data: Pick<CreateQuotationInput, "packageEstimate" | "hotelEstimate" | "transportEstimate" | "activityEstimate" | "taxRate" | "discount" | "markup">) {
  const subtotal = n(data.packageEstimate) + n(data.hotelEstimate) + n(data.transportEstimate) + n(data.activityEstimate);
  const taxAmount = subtotal * (n(data.taxRate) / 100);
  const finalPrice = Math.max(0, subtotal + taxAmount + n(data.markup) - n(data.discount));
  return { subtotal, taxAmount, finalPrice };
}

function lineItems(data: CreateQuotationInput | UpdateQuotationInput): QuotationLineItem[] {
  const allBase: QuotationLineItem[] = [
    { type: "PACKAGE", description: "Package estimate", amount: n(data.packageEstimate) },
    { type: "HOTEL", description: "Hotel estimate", amount: n(data.hotelEstimate) },
    { type: "TRANSPORT", description: "Transport estimate", amount: n(data.transportEstimate) },
    { type: "ACTIVITY", description: "Activity estimate", amount: n(data.activityEstimate) }
  ];
  const base = allBase.filter((item) => item.amount > 0);
  const extras: QuotationLineItem[] = (data.lineItems ?? []).map((item) => ({ type: item.type, description: item.description, amount: n(item.amount) }));
  return [...base, ...extras];
}

async function nextQuotationNumber(context: QuotationContext) {
  const [row] = await db.select({ value: sql<number>`count(${quotations.id})` }).from(quotations).where(eq(quotations.agencyId, context.agencyId));
  return `QT-${new Date().getFullYear()}-${String(Number(row?.value ?? 0) + 1).padStart(5, "0")}`;
}

export async function getQuotationFormOptions(context: QuotationContext) {
  const [leadRows, packageRows] = await Promise.all([
    db.select({ id: leads.id, name: leads.name, phone: leads.phone, email: leads.email, destination: leads.destination, travelDate: leads.travelDate, tripEndDate: leads.tripEndDate, adults: leads.adults, children: leads.children, budget: leads.budget }).from(leads).where(and(eq(leads.agencyId, context.agencyId), isNull(leads.deletedAt))).orderBy(desc(leads.createdAt)).limit(300),
    db.select({ id: packages.id, title: packages.title, destination: packages.destination, duration: packages.duration, finalPrice: packages.finalPrice, startingPrice: packages.startingPrice }).from(packages).where(and(eq(packages.agencyId, context.agencyId), isNull(packages.deletedAt))).orderBy(packages.title).limit(300)
  ]);
  return { leads: leadRows, packages: packageRows };
}

export async function createQuotation(context: QuotationContext, data: CreateQuotationInput & { bookingId?: string | null }) {
  const lead = await assertLead(context, data.leadId);
  const packageSnapshot = await getPackageSnapshot(context, clean(data.selectedPackageId));
  const total = totals(data);
  const [quotation] = await db.insert(quotations).values({
    agencyId: context.agencyId,
    leadId: lead.id,
    bookingId: clean(data.bookingId),
    createdById: context.userId,
    quotationNumber: await nextQuotationNumber(context),
    customerSnapshot: customerSnapshot(lead),
    tripSnapshot: tripSnapshot(lead),
    packageSnapshot,
    lineItems: lineItems(data),
    packageEstimate: asMoney(data.packageEstimate),
    hotelEstimate: asMoney(data.hotelEstimate),
    transportEstimate: asMoney(data.transportEstimate),
    activityEstimate: asMoney(data.activityEstimate),
    subtotal: asMoney(total.subtotal),
    taxRate: asMoney(data.taxRate),
    taxAmount: asMoney(total.taxAmount),
    discount: asMoney(data.discount),
    markup: asMoney(data.markup),
    finalPrice: asMoney(total.finalPrice),
    expiresAt: data.expiresAt ?? null,
    notes: clean(data.notes)
  }).returning();
  await markLeadQuotationCreated(context, lead.id, quotation.id, "Quotation created");
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: "QUOTATION_CREATED", entityType: "Quotation", entityId: quotation.id, module: "LEAD", newValues: quotation });
  return quotation;
}

export async function updateQuotation(context: QuotationContext, data: UpdateQuotationInput) {
  const old = await assertQuotation(context, data.id);
  const lead = await assertLead(context, data.leadId);
  const packageSnapshot = data.selectedPackageId ? await getPackageSnapshot(context, clean(data.selectedPackageId)) : old.packageSnapshot;
  const total = totals(data);
  const [quotation] = await db.update(quotations).set({
    leadId: lead.id,
    status: data.status ?? old.status,
    customerSnapshot: customerSnapshot(lead),
    tripSnapshot: tripSnapshot(lead),
    packageSnapshot,
    lineItems: lineItems(data),
    packageEstimate: asMoney(data.packageEstimate),
    hotelEstimate: asMoney(data.hotelEstimate),
    transportEstimate: asMoney(data.transportEstimate),
    activityEstimate: asMoney(data.activityEstimate),
    subtotal: asMoney(total.subtotal),
    taxRate: asMoney(data.taxRate),
    taxAmount: asMoney(total.taxAmount),
    discount: asMoney(data.discount),
    markup: asMoney(data.markup),
    finalPrice: asMoney(total.finalPrice),
    expiresAt: data.expiresAt ?? null,
    notes: clean(data.notes),
    updatedAt: new Date()
  }).where(and(eq(quotations.id, data.id), eq(quotations.agencyId, context.agencyId), isNull(quotations.deletedAt))).returning();
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: "QUOTATION_UPDATED", entityType: "Quotation", entityId: data.id, module: "LEAD", oldValues: old, newValues: quotation });
  return quotation;
}

export async function reviseQuotation(context: QuotationContext, id: string) {
  const old = await assertQuotation(context, id);
  const [quotation] = await db.update(quotations).set({ status: "REVISED", revisionNumber: old.revisionNumber + 1, updatedAt: new Date() }).where(and(eq(quotations.id, id), eq(quotations.agencyId, context.agencyId))).returning();
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: "QUOTATION_REVISED", entityType: "Quotation", entityId: id, module: "LEAD", oldValues: old, newValues: quotation });
  return quotation;
}

export async function updateQuotationStatus(context: QuotationContext, id: string, status: "ACCEPTED" | "REJECTED" | "EXPIRED") {
  const old = await assertQuotation(context, id);
  const [quotation] = await db.update(quotations).set({ status, updatedAt: new Date() }).where(and(eq(quotations.id, id), eq(quotations.agencyId, context.agencyId))).returning();
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: "QUOTATION_STATUS_CHANGED", entityType: "Quotation", entityId: id, module: "LEAD", oldValues: { status: old.status }, newValues: { status } });
  return quotation;
}

export async function softDeleteQuotation(context: QuotationContext, id: string) {
  const old = await assertQuotation(context, id);
  await db.update(quotations).set({ deletedAt: new Date(), updatedAt: new Date() }).where(and(eq(quotations.id, id), eq(quotations.agencyId, context.agencyId), isNull(quotations.deletedAt)));
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: "QUOTATION_DELETED", entityType: "Quotation", entityId: id, module: "LEAD", oldValues: old });
  return old;
}

export async function sendQuotation(context: QuotationContext, id: string, channel: "email" | "whatsapp", message?: string | null) {
  const detail = await getQuotationById(context, id);
  if (!detail) throw new Error("Quotation not found.");
  const q = detail.quotation;
  const customer = q.customerSnapshot as { name?: string; email?: string | null; phone?: string | null; whatsapp?: string | null };
  const body = message?.trim() || [`Hi ${customer.name ?? "there"},`, "", `Please find quotation ${q.quotationNumber} for ${detail.destination ?? "your trip"}.`, `Final price: Rs. ${Number(q.finalPrice).toLocaleString("en-IN")}`, q.expiresAt ? `Valid until: ${q.expiresAt.toLocaleDateString("en-IN")}` : null].filter(Boolean).join("\n");
  if (channel === "email") {
    if (!customer.email) throw new Error("Lead has no email address.");
    await sendGmailMessage(context, { toEmail: customer.email, subject: `Quotation ${q.quotationNumber}`, body });
  } else {
    const number = customer.whatsapp || customer.phone;
    if (!number) throw new Error("Lead has no phone or WhatsApp number.");
    await queueWhatsAppText({ agencyId: context.agencyId, userId: context.userId, toNumber: number, message: body });
  }
  const [quotation] = await db.update(quotations).set({ status: "SENT", sentVia: channel, sentAt: new Date(), updatedAt: new Date() }).where(and(eq(quotations.id, id), eq(quotations.agencyId, context.agencyId))).returning();
  await markLeadQuotationCreated(context, quotation.leadId, quotation.id, "Quotation sent");
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: "QUOTATION_SENT", entityType: "Quotation", entityId: id, module: channel === "email" ? "GMAIL" : "WHATSAPP", newValues: { channel } });
  return quotation;
}

async function markLeadQuotationCreated(context: QuotationContext, leadId: string, quotationId: string, description: string) {
  const [oldLead] = await db.select({ status: leads.status }).from(leads).where(and(eq(leads.id, leadId), eq(leads.agencyId, context.agencyId), isNull(leads.deletedAt))).limit(1);
  if (!oldLead || oldLead.status === "WON" || oldLead.status === "LOST") return;
  await db.update(leads).set({ status: "QUOTATION_CREATED", updatedAt: new Date() }).where(and(eq(leads.id, leadId), eq(leads.agencyId, context.agencyId), isNull(leads.deletedAt)));
  await db.insert(leadActivities).values({ agencyId: context.agencyId, leadId, userId: context.userId, action: "LEAD_STATUS_CHANGED", description, metadata: { quotationId, status: "QUOTATION_CREATED" } });
}
