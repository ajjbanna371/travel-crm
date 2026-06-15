import { randomUUID } from "crypto";
import { and, asc, count, desc, eq, gte, like, inArray, isNull, lte, or, sql } from "drizzle-orm";
import { db } from "@/db";
import { bookings, customers, leadActivities, leadFollowUps, leadNotes, leads, notifications, packages, users } from "@/db/schema";
import { sendGmailMessage } from "@/features/gmail/gmail.service";
import { queueWhatsAppText } from "@/features/whatsapp/whatsapp.queue";
import { createAuditLog } from "@/lib/audit";
import { createBooking } from "@/features/bookings/bookings.service";
import { LEAD_EXPORT_COLUMNS, LEAD_PAGE_SIZE } from "./leads.constants";
import type { CreateLeadInput, LeadFiltersInput, UpdateLeadInput } from "./leads.schema";
import type { LeadContext, LeadFilters } from "./leads.types";

function clean(value: string | null | undefined) { return value && value.trim() ? value.trim() : null; }
function money(value: unknown) { return value === undefined || value === null || value === "" ? null : Number(value).toFixed(2); }
function csv(value: unknown) { const text = value instanceof Date ? value.toISOString() : String(value ?? ""); return `"${text.replace(/"/g, '""')}"`; }
function leadRequestSummary(lead: typeof leads.$inferSelect) {
  return [
    `Destination: ${lead.destination ?? "Not specified"}`,
    lead.pickupLocation ? `Pickup: ${lead.pickupLocation}` : null,
    lead.dropLocation ? `Drop: ${lead.dropLocation}` : null,
    lead.vehicleType ? `Vehicle request: ${lead.vehicleType}` : null,
    lead.websitePage ? `Website page: ${lead.websitePage}` : null,
    lead.websiteFormName ? `Website form: ${lead.websiteFormName}` : null,
    lead.requestedBenefits ? `Requested benefits: ${lead.requestedBenefits}` : null
  ].filter(Boolean).join(" | ");
}

function leadWhere(context: LeadContext, filters: LeadFilters = {}) {
  const where = [eq(leads.agencyId, context.agencyId), isNull(leads.deletedAt)];
  if (filters.search) {
    const search = `%${filters.search}%`;
    where.push(or(like(leads.name, search), like(leads.phone, search), like(leads.whatsapp, search), like(leads.email, search), like(leads.destination, search), like(leads.pickupLocation, search), like(leads.dropLocation, search), like(leads.vehicleType, search))!);
  }
  if (filters.status) where.push(eq(leads.status, filters.status));
  if (filters.source) where.push(eq(leads.source, filters.source));
  if (filters.websiteOnly) where.push(eq(leads.source, "WEBSITE"));
  if (filters.assignedTo) where.push(eq(leads.assignedStaffId, filters.assignedTo));
  if (filters.destination) where.push(like(leads.destination, `%${filters.destination}%`));
  if (filters.travelFrom) where.push(gte(leads.travelDate, filters.travelFrom));
  if (filters.travelTo) where.push(lte(leads.travelDate, filters.travelTo));
  if (filters.followUpFrom) where.push(gte(leads.followUpDate, filters.followUpFrom));
  if (filters.followUpTo) where.push(lte(leads.followUpDate, filters.followUpTo));
  if (filters.overdue) where.push(and(lte(leads.followUpDate, new Date()), or(eq(leads.status, "FOLLOW_UP"), eq(leads.status, "CONTACTED")))!);
  return where;
}

function order(filters: LeadFilters) {
  const dir = filters.sortDir === "asc" ? asc : desc;
  const col = filters.sortBy === "name" ? leads.name : filters.sortBy === "travelDate" ? leads.travelDate : filters.sortBy === "followUpDate" ? leads.followUpDate : filters.sortBy === "status" ? leads.status : leads.createdAt;
  return dir(col);
}

async function activity(tx: { insert: typeof db.insert }, context: LeadContext, leadId: string, action: string, description: string, metadata?: Record<string, unknown>) {
  await tx.insert(leadActivities).values({ agencyId: context.agencyId, leadId, userId: context.userId, action, description, metadata });
}

export async function listLeads(context: LeadContext, filters: LeadFilters = {}) {
  const page = filters.page ?? 1;
  const pageSize = filters.pageSize ?? LEAD_PAGE_SIZE;
  const where = leadWhere(context, filters);
  const [total] = await db.select({ value: count(leads.id) }).from(leads).where(and(...where));
  const rows = await db.select({
    id: leads.id, name: leads.name, phone: leads.phone, whatsapp: leads.whatsapp, email: leads.email, destination: leads.destination,
    pickupLocation: leads.pickupLocation, dropLocation: leads.dropLocation, travelDate: leads.travelDate, tripEndDate: leads.tripEndDate, vehicleType: leads.vehicleType, persons: leads.persons, adults: leads.adults, children: leads.children, budget: leads.budget, source: leads.source, websitePage: leads.websitePage, websiteFormName: leads.websiteFormName, requestedBenefits: leads.requestedBenefits, status: leads.status,
    followUpDate: leads.followUpDate, createdAt: leads.createdAt, assignedStaffId: leads.assignedStaffId, assignedStaffName: users.name
  }).from(leads).leftJoin(users, eq(leads.assignedStaffId, users.id)).where(and(...where)).orderBy(order(filters)).limit(pageSize).offset((page - 1) * pageSize);
  return { rows, total: Number(total?.value ?? 0), page, pageSize };
}

export async function getLeadById(context: LeadContext, leadId: string) {
  const [lead] = await db.select({ lead: leads, assignedStaffName: users.name }).from(leads).leftJoin(users, eq(leads.assignedStaffId, users.id)).where(and(eq(leads.id, leadId), eq(leads.agencyId, context.agencyId), isNull(leads.deletedAt))).limit(1);
  return lead ?? null;
}

async function assertLead(context: LeadContext, leadId: string) {
  const row = await getLeadById(context, leadId);
  if (!row) throw new Error("Lead not found.");
  return row.lead;
}

async function validateStaff(context: LeadContext, staffId?: string | null) {
  if (!staffId) return null;
  const [staff] = await db.select({ id: users.id, name: users.name }).from(users).where(and(eq(users.id, staffId), eq(users.agencyId, context.agencyId), inArray(users.userRole, ["STAFF", "AGENCY_ADMIN"]), isNull(users.deletedAt))).limit(1);
  if (!staff) throw new Error("Assigned staff must belong to this agency.");
  return staff;
}

async function assertPackage(context: LeadContext, packageId: string) {
  const [pkg] = await db.select({ id: packages.id, title: packages.title }).from(packages).where(and(eq(packages.id, packageId), eq(packages.agencyId, context.agencyId), isNull(packages.deletedAt))).limit(1);
  if (!pkg) throw new Error("Package must belong to this agency.");
  return pkg;
}

export async function createLead(context: LeadContext, data: CreateLeadInput) {
  await validateStaff(context, clean(data.assignedStaffId));
  const [lead] = await db.insert(leads).values({
    agencyId: context.agencyId, name: data.name, phone: data.phone, whatsapp: clean(data.whatsapp) ?? data.phone, email: clean(data.email),
    destination: data.destination, pickupLocation: clean(data.pickupLocation), dropLocation: clean(data.dropLocation), travelDate: data.travelDate ? new Date(data.travelDate) : null, tripEndDate: data.tripEndDate ? new Date(data.tripEndDate) : null, vehicleType: clean(data.vehicleType), persons: (data.adults ?? 1) + (data.children ?? 0), adults: data.adults ?? 1, children: data.children ?? 0, budget: money(data.budget),
    source: data.source, websitePage: clean(data.websitePage), websiteFormName: clean(data.websiteFormName), requestedBenefits: clean(data.requestedBenefits), assignedStaffId: clean(data.assignedStaffId), status: data.status, followUpDate: data.followUpDate ? new Date(data.followUpDate) : null, notes: clean(data.notes)
  }).returning();
  await activity(db, context, lead.id, "LEAD_CREATED", "Lead created", { status: lead.status });
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: "LEAD_CREATED", entityType: "Lead", entityId: lead.id, newValues: lead });
  return lead;
}

export async function updateLead(context: LeadContext, leadId: string, data: UpdateLeadInput) {
  const old = await assertLead(context, leadId);
  await validateStaff(context, clean(data.assignedStaffId));
  const [lead] = await db.update(leads).set({
    name: data.name, phone: data.phone, whatsapp: data.whatsapp === "" ? data.phone : data.whatsapp, email: clean(data.email),
    destination: data.destination, pickupLocation: clean(data.pickupLocation), dropLocation: clean(data.dropLocation), travelDate: data.travelDate ? new Date(data.travelDate) : null, tripEndDate: data.tripEndDate ? new Date(data.tripEndDate) : null, vehicleType: clean(data.vehicleType), persons: ((data.adults ?? old.adults) + (data.children ?? old.children)), adults: data.adults, children: data.children, budget: money(data.budget),
    source: data.source, websitePage: clean(data.websitePage), websiteFormName: clean(data.websiteFormName), requestedBenefits: clean(data.requestedBenefits), assignedStaffId: clean(data.assignedStaffId), status: data.status, followUpDate: data.followUpDate ? new Date(data.followUpDate) : null, notes: clean(data.notes), updatedAt: new Date()
  }).where(and(eq(leads.id, leadId), eq(leads.agencyId, context.agencyId), isNull(leads.deletedAt))).returning();
  await activity(db, context, leadId, "LEAD_UPDATED", "Lead updated");
  if (old.status !== lead.status) await activity(db, context, leadId, "LEAD_STATUS_CHANGED", `Status changed from ${old.status} to ${lead.status}`);
  if (old.assignedStaffId !== lead.assignedStaffId) await activity(db, context, leadId, "LEAD_ASSIGNED", "Assigned staff changed", { old: old.assignedStaffId, new: lead.assignedStaffId });
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: "LEAD_UPDATED", entityType: "Lead", entityId: leadId, oldValues: old, newValues: lead });
  return lead;
}

export async function softDeleteLead(context: LeadContext, leadId: string) {
  const old = await assertLead(context, leadId);
  await db.update(leads).set({ deletedAt: new Date(), updatedAt: new Date() }).where(and(eq(leads.id, leadId), eq(leads.agencyId, context.agencyId), isNull(leads.deletedAt)));
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: "LEAD_DELETED", entityType: "Lead", entityId: leadId, oldValues: old });
}

export async function assignLeadToStaff(context: LeadContext, leadId: string, staffId?: string | null) {
  await assertLead(context, leadId);
  const staff = await validateStaff(context, staffId);
  const [lead] = await db.update(leads).set({ assignedStaffId: staff?.id ?? null, updatedAt: new Date() }).where(and(eq(leads.id, leadId), eq(leads.agencyId, context.agencyId))).returning();
  if (staff) await db.insert(notifications).values({ agencyId: context.agencyId, userId: staff.id, title: "Lead assigned", message: `${lead.name} has been assigned to you.`, type: "INFO", metadata: { leadId } });
  await activity(db, context, leadId, "LEAD_ASSIGNED", staff ? `Assigned to ${staff.name}` : "Assignment cleared");
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: "LEAD_ASSIGNED", entityType: "Lead", entityId: leadId, newValues: { staffId: staff?.id ?? null } });
  return lead;
}

export async function updateLeadStatus(context: LeadContext, leadId: string, status: typeof leads.$inferSelect.status) {
  const old = await assertLead(context, leadId);
  const [lead] = await db.update(leads).set({ status, updatedAt: new Date() }).where(and(eq(leads.id, leadId), eq(leads.agencyId, context.agencyId), isNull(leads.deletedAt))).returning();
  if (!lead) throw new Error("Lead not found.");
  if (old.status !== lead.status) {
    await activity(db, context, leadId, "LEAD_STATUS_CHANGED", `Status changed from ${old.status} to ${lead.status}`);
    await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: "LEAD_STATUS_CHANGED", entityType: "Lead", entityId: leadId, oldValues: { status: old.status }, newValues: { status: lead.status } });
  }
  return lead;
}

export async function convertLeadToCustomer(context: LeadContext, leadId: string) {
  const lead = await assertLead(context, leadId);
  if (lead.convertedCustomerId) throw new Error("Lead is already converted to a customer.");
  const customerId = randomUUID();
  return db.transaction(async (tx) => {
    await tx.insert(customers).values({ id: customerId, agencyId: context.agencyId, name: lead.name, mobile: lead.phone, whatsapp: lead.whatsapp ?? lead.phone, email: lead.email, city: null, state: null, country: "India", customerType: "INDIVIDUAL", leadSource: lead.source, status: "CONVERTED", notes: `Converted from lead. ${leadRequestSummary(lead)}${lead.notes ? `\n${lead.notes}` : ""}` });
    await tx.update(leads).set({ status: "WON", convertedCustomerId: customerId, updatedAt: new Date() }).where(and(eq(leads.id, leadId), eq(leads.agencyId, context.agencyId)));
    await activity(tx, context, leadId, "LEAD_CONVERTED_TO_CUSTOMER", "Converted to customer", { customerId });
    await tx.insert(leadActivities).values({ agencyId: context.agencyId, leadId, userId: context.userId, action: "LEAD_STATUS_CHANGED", description: "Status changed to WON", metadata: { status: "WON" } });
    return { id: customerId };
  }).then(async (customer) => {
    await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: "LEAD_CONVERTED_TO_CUSTOMER", entityType: "Lead", entityId: leadId, newValues: { customerId: customer.id } });
    return customer;
  });
}

export async function convertLeadToBooking(context: LeadContext, leadId: string, packageId?: string | null) {
  const lead = await assertLead(context, leadId);
  if (lead.convertedBookingId) throw new Error("Lead is already converted to a booking.");
  let customerId = lead.convertedCustomerId;
  if (customerId) {
    const [existingCustomer] = await db
      .select({ id: customers.id })
      .from(customers)
      .where(and(eq(customers.id, customerId), eq(customers.agencyId, context.agencyId), isNull(customers.deletedAt)))
      .limit(1);
    if (!existingCustomer) customerId = null;
  }
  if (!customerId) {
    customerId = randomUUID();
    await db.insert(customers).values({ id: customerId, agencyId: context.agencyId, name: lead.name, mobile: lead.phone, whatsapp: lead.whatsapp ?? lead.phone, email: lead.email, country: "India", customerType: "INDIVIDUAL", leadSource: lead.source, status: "CONVERTED", notes: `Created during lead booking conversion. ${leadRequestSummary(lead)}` });
  }
  if (!customerId) throw new Error("Customer conversion failed.");
  const booking = await createBooking(context, { customerId, packageId: packageId || undefined, travelDate: (lead.travelDate ?? new Date()).toISOString(), returnDate: lead.tripEndDate ? lead.tripEndDate.toISOString() : undefined, passengers: lead.persons, adults: lead.adults, children: lead.children, pickupLocation: lead.pickupLocation ?? undefined, dropLocation: lead.dropLocation ?? undefined, bookingAmount: 0, advanceAmount: 0, pendingAmount: 0, paymentStatus: "PENDING", bookingStatus: "INQUIRY_RECEIVED", tripStatus: "NOT_STARTED", notes: `Converted from lead. ${leadRequestSummary(lead)}${lead.notes ? `\n${lead.notes}` : ""}` });
  await db.update(leads).set({ status: "WON", convertedCustomerId: customerId, convertedBookingId: booking.id, updatedAt: new Date() }).where(and(eq(leads.id, leadId), eq(leads.agencyId, context.agencyId)));
  await activity(db, context, leadId, "LEAD_CONVERTED_TO_BOOKING", "Converted to booking inquiry", { bookingId: booking.id, customerId });
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: "LEAD_CONVERTED_TO_BOOKING", entityType: "Lead", entityId: leadId, newValues: { bookingId: booking.id } });
  return booking;
}

export async function createLeadFollowUp(context: LeadContext, leadId: string, data: { assignedToId?: string | null; title: string; notes?: string | null; followUpAt: Date }) {
  await assertLead(context, leadId);
  await validateStaff(context, data.assignedToId);
  const [followUp] = await db.insert(leadFollowUps).values({ agencyId: context.agencyId, leadId, assignedToId: data.assignedToId || null, title: data.title, notes: clean(data.notes), followUpAt: data.followUpAt }).returning();
  await db.update(leads).set({ followUpDate: data.followUpAt, status: "FOLLOW_UP", updatedAt: new Date() }).where(and(eq(leads.id, leadId), eq(leads.agencyId, context.agencyId)));
  await activity(db, context, leadId, "LEAD_FOLLOWUP_CREATED", `Follow-up scheduled: ${data.title}`);
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: "LEAD_FOLLOWUP_CREATED", entityType: "Lead", entityId: leadId, newValues: followUp });
  return followUp;
}

export async function completeLeadFollowUp(context: LeadContext, followUpId: string) {
  const [followUp] = await db.update(leadFollowUps).set({ isCompleted: true, completedAt: new Date(), updatedAt: new Date() }).where(and(eq(leadFollowUps.id, followUpId), eq(leadFollowUps.agencyId, context.agencyId), eq(leadFollowUps.isCompleted, false))).returning();
  if (!followUp) throw new Error("Follow-up not found.");
  const [next] = await db.select({ followUpAt: leadFollowUps.followUpAt }).from(leadFollowUps).where(and(eq(leadFollowUps.agencyId, context.agencyId), eq(leadFollowUps.leadId, followUp.leadId), eq(leadFollowUps.isCompleted, false))).orderBy(asc(leadFollowUps.followUpAt)).limit(1);
  await db.update(leads).set({ followUpDate: next?.followUpAt ?? null, updatedAt: new Date() }).where(and(eq(leads.id, followUp.leadId), eq(leads.agencyId, context.agencyId)));
  await activity(db, context, followUp.leadId, "LEAD_FOLLOWUP_COMPLETED", `Follow-up completed: ${followUp.title}`);
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: "LEAD_FOLLOWUP_COMPLETED", entityType: "Lead", entityId: followUp.leadId, newValues: followUp });
  return followUp;
}

export async function createLeadNote(context: LeadContext, leadId: string, note: string) {
  await assertLead(context, leadId);
  const [row] = await db.insert(leadNotes).values({ agencyId: context.agencyId, leadId, userId: context.userId, note }).returning();
  await activity(db, context, leadId, "LEAD_NOTE_CREATED", "Note added");
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: "LEAD_NOTE_CREATED", entityType: "Lead", entityId: leadId, newValues: row });
  return row;
}

export async function getLeadTimeline(context: LeadContext, leadId: string) {
  await assertLead(context, leadId);
  const [activities, notes] = await Promise.all([
    db.select().from(leadActivities).where(and(eq(leadActivities.agencyId, context.agencyId), eq(leadActivities.leadId, leadId))).orderBy(desc(leadActivities.createdAt)),
    db.select({ id: leadNotes.id, agencyId: leadNotes.agencyId, leadId: leadNotes.leadId, userId: leadNotes.userId, action: sql<string>`'LEAD_NOTE'`, description: leadNotes.note, metadata: sql<Record<string, unknown> | null>`null`, createdAt: leadNotes.createdAt }).from(leadNotes).where(and(eq(leadNotes.agencyId, context.agencyId), eq(leadNotes.leadId, leadId))).orderBy(desc(leadNotes.createdAt))
  ]);
  return [...activities, ...notes].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
}

export async function getLeadFollowUps(context: LeadContext, leadId: string) {
  await assertLead(context, leadId);
  return db.select().from(leadFollowUps).where(and(eq(leadFollowUps.agencyId, context.agencyId), eq(leadFollowUps.leadId, leadId))).orderBy(asc(leadFollowUps.followUpAt));
}

export async function listLeadFollowUps(context: LeadContext, filters: { status?: "open" | "completed"; overdue?: boolean; assignedTo?: string; search?: string; page?: number; pageSize?: number } = {}) {
  const page = filters.page ?? 1;
  const pageSize = filters.pageSize ?? 50;
  const where = [eq(leadFollowUps.agencyId, context.agencyId)];
  if (filters.status === "open") where.push(eq(leadFollowUps.isCompleted, false));
  if (filters.status === "completed") where.push(eq(leadFollowUps.isCompleted, true));
  if (filters.overdue) where.push(and(eq(leadFollowUps.isCompleted, false), lte(leadFollowUps.followUpAt, new Date()))!);
  if (filters.assignedTo) where.push(eq(leadFollowUps.assignedToId, filters.assignedTo));
  if (filters.search) {
    const term = `%${filters.search}%`;
    where.push(or(like(leadFollowUps.title, term), like(leadFollowUps.notes, term), like(leads.name, term), like(leads.phone, term), like(leads.destination, term))!);
  }
  const [total] = await db.select({ value: count(leadFollowUps.id) }).from(leadFollowUps).innerJoin(leads, and(eq(leadFollowUps.leadId, leads.id), eq(leads.agencyId, context.agencyId))).where(and(...where));
  const rows = await db.select({
    id: leadFollowUps.id,
    leadId: leadFollowUps.leadId,
    leadName: leads.name,
    leadPhone: leads.phone,
    leadDestination: leads.destination,
    title: leadFollowUps.title,
    notes: leadFollowUps.notes,
    followUpAt: leadFollowUps.followUpAt,
    isCompleted: leadFollowUps.isCompleted,
    completedAt: leadFollowUps.completedAt,
    assignedToId: leadFollowUps.assignedToId,
    assignedToName: users.name,
    createdAt: leadFollowUps.createdAt
  }).from(leadFollowUps)
    .innerJoin(leads, and(eq(leadFollowUps.leadId, leads.id), eq(leads.agencyId, context.agencyId)))
    .leftJoin(users, and(eq(leadFollowUps.assignedToId, users.id), eq(users.agencyId, context.agencyId)))
    .where(and(...where))
    .orderBy(asc(leadFollowUps.followUpAt), desc(leadFollowUps.createdAt))
    .limit(pageSize)
    .offset((page - 1) * pageSize);
  return { rows, total: Number(total?.value ?? 0), page, pageSize };
}

export async function getLeadStats(context: LeadContext) {
  const [row] = await db.select({ total: count(leads.id), converted: sql<number>`sum(case when ${leads.status} in ('WON','SUCCESS','CONVERTED') then 1 else 0 end)`, overdue: sql<number>`sum(case when ${leads.followUpDate} < now() and ${leads.status} in ('PENDING','NEW','CONTACTED','FOLLOW_UP','QUOTATION_SENT','QUOTATION_CREATED') then 1 else 0 end)` }).from(leads).where(and(eq(leads.agencyId, context.agencyId), isNull(leads.deletedAt)));
  return { total: Number(row?.total ?? 0), converted: Number(row?.converted ?? 0), overdue: Number(row?.overdue ?? 0), conversionRate: Number(row?.total ?? 0) ? Math.round((Number(row?.converted ?? 0) / Number(row?.total ?? 1)) * 100) : 0 };
}

export async function exportLeads(context: LeadContext, filters: LeadFiltersInput) {
  const result = await listLeads(context, { ...filters, status: filters.status || undefined, source: filters.source || undefined, assignedTo: filters.assignedTo || undefined, page: 1, pageSize: 10000 });
  const lines = [LEAD_EXPORT_COLUMNS.join(",")];
  for (const row of result.rows) lines.push(LEAD_EXPORT_COLUMNS.map((column) => csv(column === "assignedStaff" ? row.assignedStaffName : row[column as keyof typeof row])).join(","));
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: "LEAD_EXPORTED", entityType: "Lead", newValues: { filters, count: result.rows.length } });
  return lines.join("\n");
}

export async function getStaffOptions(context: LeadContext) {
  return db.select({ id: users.id, name: users.name, email: users.email }).from(users).where(and(eq(users.agencyId, context.agencyId), inArray(users.userRole, ["STAFF", "AGENCY_ADMIN"]), eq(users.isActive, true), isNull(users.deletedAt))).orderBy(users.name);
}

export async function getPackageOptions(context: LeadContext) {
  return db.select({ id: packages.id, title: packages.title }).from(packages).where(and(eq(packages.agencyId, context.agencyId), isNull(packages.deletedAt))).orderBy(packages.title);
}

export async function sendLeadPackageWhatsapp(context: LeadContext, leadId: string, packageId?: string | null) {
  const lead = await assertLead(context, leadId);
  const message = `Hi ${lead.name}, here are travel package details for ${lead.destination}.`;
  const log = await queueWhatsAppText({ agencyId: context.agencyId, userId: context.userId, toNumber: lead.whatsapp ?? lead.phone, message });
  await activity(db, context, leadId, "LEAD_WHATSAPP_SENT", "WhatsApp package sharing queued", { packageId: packageId ?? null, logId: log.jobLogId ?? null });
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: "LEAD_WHATSAPP_SENT", entityType: "Lead", entityId: leadId, newValues: { logId: log.jobLogId ?? null } });
  return log;
}

export async function sendLeadPackageGmail(context: LeadContext, leadId: string, packageId?: string | null) {
  const lead = await assertLead(context, leadId);
  if (!lead.email) throw new Error("Lead has no email address.");
  const pkg = packageId ? await assertPackage(context, packageId) : null;
  const subject = pkg ? `Travel package details for ${lead.destination} - ${pkg.title}` : `Travel package details for ${lead.destination}`;
  const body = [
    `Hi ${lead.name},`,
    "",
    `Please find the travel details for ${lead.destination}.`,
    pkg ? `Selected package: ${pkg.title}` : null,
    lead.pickupLocation ? `Pickup: ${lead.pickupLocation}` : null,
    lead.dropLocation ? `Drop: ${lead.dropLocation}` : null,
    lead.travelDate ? `Trip start: ${lead.travelDate.toLocaleDateString("en-IN")}` : null,
    lead.tripEndDate ? `Trip end: ${lead.tripEndDate.toLocaleDateString("en-IN")}` : null,
    lead.vehicleType ? `Vehicle: ${lead.vehicleType}` : null,
    lead.requestedBenefits ? `Requested benefits: ${lead.requestedBenefits}` : null,
    `Travellers: ${lead.adults} adult${lead.adults === 1 ? "" : "s"}${lead.children ? `, ${lead.children} child${lead.children === 1 ? "" : "ren"}` : ""}`,
    lead.budget ? `Budget: ₹${Number(lead.budget).toLocaleString("en-IN")}` : null,
    "",
    "Regards,",
    "Travel team"
  ].filter(Boolean).join("\n");
  const result = await sendGmailMessage(context, { toEmail: lead.email, subject, body });
  await activity(db, context, leadId, "LEAD_GMAIL_SENT", "Gmail package sharing queued", { packageId: packageId ?? null, logId: result.providerMessageId ?? null });
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: "LEAD_GMAIL_SENT", entityType: "Lead", entityId: leadId, newValues: { logId: result.providerMessageId ?? null } });
  return result;
}

export async function getLeadReportFoundation(context: LeadContext) {
  const [bySource, byStatus, staffWise, stats] = await Promise.all([
    db.select({ name: leads.source, value: count(leads.id) }).from(leads).where(and(eq(leads.agencyId, context.agencyId), isNull(leads.deletedAt))).groupBy(leads.source),
    db.select({ name: leads.status, value: count(leads.id) }).from(leads).where(and(eq(leads.agencyId, context.agencyId), isNull(leads.deletedAt))).groupBy(leads.status),
    db.select({ name: users.name, value: count(leads.id) }).from(leads).leftJoin(users, eq(leads.assignedStaffId, users.id)).where(and(eq(leads.agencyId, context.agencyId), isNull(leads.deletedAt))).groupBy(users.name),
    getLeadStats(context)
  ]);
  return { bySource, byStatus, staffWise, stats };
}
