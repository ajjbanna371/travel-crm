import { and, asc, count, desc, eq, gte, like, isNull, lte, or, sql } from "drizzle-orm";
import { db } from "@/db";
import { bookingCustomizations, bookings, customers, customizationActivities, leads, notifications, packageAddons, packages } from "@/db/schema";
import { createAuditLog } from "@/lib/audit";
import { createBooking, recalculateBookingPaymentStatus } from "@/features/bookings/bookings.service";
import { getPublicPackageBySlug } from "@/features/public-site/public.service";
import { queueWhatsAppText } from "@/features/whatsapp/whatsapp.queue";
import type { PublicAgencyContext } from "@/features/public-site/public.types";
import { CUSTOMIZATION_AUDIT_EVENTS, CUSTOMIZATION_PAGE_SIZE } from "./customizations.constants";
import type { CustomizationContext, CustomizationFilters } from "./customizations.types";
import type { SubmitPackageCustomizationInput } from "./customizations.schema";

function clean(value?: string | null) { return value && value.trim() ? value.trim() : null; }
function money(value: unknown) { return value === undefined || value === null || value === "" ? null : Number(value).toFixed(2); }
function csv(value: unknown) { const text = value instanceof Date ? value.toISOString() : String(value ?? ""); return `"${text.replace(/"/g, '""')}"`; }

async function findOrCreateCustomer(context: PublicAgencyContext, data: SubmitPackageCustomizationInput) {
  const [existing] = await db.select().from(customers).where(and(eq(customers.agencyId, context.agencyId), or(eq(customers.mobile, data.mobile), data.email ? eq(customers.email, data.email) : eq(customers.mobile, data.mobile))!, isNull(customers.deletedAt))).limit(1);
  if (existing) return existing;
  const [customer] = await db.insert(customers).values({ agencyId: context.agencyId, name: data.name, mobile: data.mobile, whatsapp: data.whatsapp, email: data.email ?? null, country: "India", customerType: "INDIVIDUAL", leadSource: "WEBSITE", status: "NEW", notes: clean(data.specialRequirements) }).returning();
  return customer;
}

function requestDetails(data: SubmitPackageCustomizationInput) {
  return {
    requestTypes: data.requestTypes,
    extraActivityDetails: data.extraActivityDetails,
    hotelUpgradePreference: data.hotelUpgradePreference,
    extraDayCount: data.extraDayCount,
    vehicleTypePreference: data.vehicleTypePreference,
    foodPreference: data.foodPreference,
    addons: data.addons,
    tourType: data.tourType,
    budget: data.budget,
    customSuggestion: data.customSuggestion,
    specialRequirements: data.specialRequirements,
    ...data.requestDetails
  };
}

export async function submitPackageCustomization(context: PublicAgencyContext, packageSlug: string, data: SubmitPackageCustomizationInput) {
  const pkg = await getPublicPackageBySlug(context, packageSlug);
  if (!pkg) throw new Error("Package is not available for customization.");
  const customer = await findOrCreateCustomer(context, data);
  const lead = await db.insert(leads).values({ agencyId: context.agencyId, name: data.name, phone: data.mobile, whatsapp: data.whatsapp, email: data.email ?? null, destination: pkg.destination, travelDate: data.travelDate ? new Date(data.travelDate) : null, persons: data.adults + data.children, budget: money(data.budget), source: "WEBSITE", status: "NEW", notes: `Package customization request for ${pkg.title}` }).returning().then((r: (typeof leads.$inferSelect)[]) => r[0]);
  const booking = await createBooking({ agencyId: context.agencyId, userId: lead.id, userRole: "STAFF", permissions: [] }, { customerId: customer.id, packageId: pkg.id, travelDate: (data.travelDate ? new Date(data.travelDate) : new Date()).toISOString(), passengers: data.adults + data.children, adults: data.adults, children: data.children, bookingAmount: Number(pkg.finalPrice ?? 0), advanceAmount: 0, pendingAmount: Number(pkg.finalPrice ?? 0), paymentStatus: "PENDING", bookingStatus: "INQUIRY_RECEIVED", tripStatus: "NOT_STARTED", notes: "Created from public customization request." });
  const [customization] = await db.insert(bookingCustomizations).values({ agencyId: context.agencyId, bookingId: booking.id, requestType: data.requestTypes.join(","), requestDetails: requestDetails(data), status: "PENDING" }).returning();
  await createCustomizationActivity({ agencyId: context.agencyId, userId: lead.id, userRole: "STAFF", permissions: [] }, { customizationId: customization.id, action: CUSTOMIZATION_AUDIT_EVENTS.SUBMITTED, description: "Public customization request submitted", metadata: { leadId: lead.id } });
  await db.insert(notifications).values({ agencyId: context.agencyId, title: "New customization request", message: `${data.name} requested changes to ${pkg.title}.`, type: "INFO", metadata: { customizationId: customization.id, bookingId: booking.id } });
  await queueWhatsAppText({ agencyId: context.agencyId, userId: lead.id, toNumber: data.whatsapp || data.mobile, message: `Hi ${data.name}, we received your customization request for ${pkg.title}.` });
  await createAuditLog({ agencyId: context.agencyId, action: CUSTOMIZATION_AUDIT_EVENTS.SUBMITTED, entityType: "BookingCustomization", entityId: customization.id, newValues: customization });
  return customization;
}

export const createCustomizationFromPublicRequest = submitPackageCustomization;

function conditions(context: CustomizationContext, filters: CustomizationFilters = {}) {
  const where = [eq(bookingCustomizations.agencyId, context.agencyId)];
  if (filters.search) {
    const term = `%${filters.search}%`;
    where.push(or(like(customers.name, term), like(customers.mobile, term), like(bookings.bookingNumber, term), like(packages.title, term))!);
  }
  if (filters.status) where.push(eq(bookingCustomizations.status, filters.status));
  if (filters.requestType) where.push(like(bookingCustomizations.requestType, `%${filters.requestType}%`));
  if (filters.pendingOnly) where.push(eq(bookingCustomizations.status, "PENDING"));
  if (filters.travelFrom) where.push(gte(bookings.travelDate, new Date(filters.travelFrom)));
  if (filters.travelTo) where.push(lte(bookings.travelDate, new Date(filters.travelTo)));
  if (filters.createdFrom) where.push(gte(bookingCustomizations.createdAt, new Date(filters.createdFrom)));
  if (filters.createdTo) where.push(lte(bookingCustomizations.createdAt, new Date(filters.createdTo)));
  return where;
}

export async function listCustomizations(context: CustomizationContext, filters: CustomizationFilters = {}) {
  const page = filters.page ?? 1, pageSize = filters.pageSize ?? CUSTOMIZATION_PAGE_SIZE;
  const where = conditions(context, filters);
  const [total] = await db.select({ value: count(bookingCustomizations.id) }).from(bookingCustomizations).innerJoin(bookings, and(eq(bookingCustomizations.bookingId, bookings.id), eq(bookings.agencyId, context.agencyId), isNull(bookings.deletedAt))).innerJoin(customers, and(eq(bookings.customerId, customers.id), eq(customers.agencyId, context.agencyId))).leftJoin(packages, and(eq(bookings.packageId, packages.id), eq(packages.agencyId, context.agencyId))).where(and(...where));
  const rows = await db.select({ id: bookingCustomizations.id, customerName: customers.name, customerMobile: customers.mobile, bookingId: bookings.id, bookingNumber: bookings.bookingNumber, packageTitle: packages.title, requestType: bookingCustomizations.requestType, requestDetails: bookingCustomizations.requestDetails, priceChange: bookingCustomizations.priceChange, status: bookingCustomizations.status, travelDate: bookings.travelDate, createdAt: bookingCustomizations.createdAt }).from(bookingCustomizations).innerJoin(bookings, and(eq(bookingCustomizations.bookingId, bookings.id), eq(bookings.agencyId, context.agencyId), isNull(bookings.deletedAt))).innerJoin(customers, and(eq(bookings.customerId, customers.id), eq(customers.agencyId, context.agencyId))).leftJoin(packages, and(eq(bookings.packageId, packages.id), eq(packages.agencyId, context.agencyId))).where(and(...where)).orderBy(desc(bookingCustomizations.createdAt)).limit(pageSize).offset((page - 1) * pageSize);
  return { rows, total: Number(total?.value ?? 0), page, pageSize };
}

export async function getCustomizationById(context: CustomizationContext, customizationId: string) {
  const [row] = await db.select({ customization: bookingCustomizations, booking: bookings, customer: customers, package: packages }).from(bookingCustomizations).innerJoin(bookings, and(eq(bookingCustomizations.bookingId, bookings.id), eq(bookings.agencyId, context.agencyId), isNull(bookings.deletedAt))).innerJoin(customers, and(eq(bookings.customerId, customers.id), eq(customers.agencyId, context.agencyId))).leftJoin(packages, and(eq(bookings.packageId, packages.id), eq(packages.agencyId, context.agencyId))).where(and(eq(bookingCustomizations.id, customizationId), eq(bookingCustomizations.agencyId, context.agencyId))).limit(1);
  return row ?? null;
}

export async function getBookingCustomizations(context: CustomizationContext, bookingId: string) {
  return db.select().from(bookingCustomizations).where(and(eq(bookingCustomizations.agencyId, context.agencyId), eq(bookingCustomizations.bookingId, bookingId))).orderBy(desc(bookingCustomizations.createdAt));
}

export async function createCustomizationActivity(context: CustomizationContext, data: { customizationId: string; action: string; description: string; metadata?: Record<string, unknown> }) {
  await db.insert(customizationActivities).values({ agencyId: context.agencyId, customizationId: data.customizationId, userId: context.userId, action: data.action, description: data.description, metadata: data.metadata ?? null });
}

async function updateBookingAmount(context: CustomizationContext, bookingId: string, priceChange?: number | null) {
  if (!priceChange) return;
  const [booking] = await db.select({
    id: bookings.id,
    agencyId: bookings.agencyId,
    bookingNumber: bookings.bookingNumber,
    bookingAmount: bookings.bookingAmount
  }).from(bookings).where(and(eq(bookings.id, bookingId), eq(bookings.agencyId, context.agencyId), isNull(bookings.deletedAt))).limit(1);
  if (!booking) throw new Error("Booking not found.");
  const next = Number(booking.bookingAmount) + Number(priceChange);
  if (next < 0) throw new Error("Final booking amount cannot be negative.");
  await db.update(bookings).set({ bookingAmount: money(next)!, updatedAt: new Date() }).where(and(eq(bookings.id, bookingId), eq(bookings.agencyId, context.agencyId)));
  await recalculateBookingPaymentStatus(context, bookingId);
}

async function review(context: CustomizationContext, customizationId: string, status: "APPROVED" | "REJECTED" | "MODIFIED", data: { adminResponse?: string; priceChange?: number | null; requestDetails?: Record<string, unknown> }) {
  const row = await getCustomizationById(context, customizationId);
  if (!row) throw new Error("Customization not found.");
  if (row.customization.status === "APPROVED" || row.customization.status === "REJECTED") throw new Error("Finalized customizations cannot be changed.");
  const [updated] = await db.update(bookingCustomizations).set({ status, adminResponse: clean(data.adminResponse), priceChange: money(data.priceChange), requestDetails: data.requestDetails ?? row.customization.requestDetails, updatedAt: new Date() }).where(and(eq(bookingCustomizations.id, customizationId), eq(bookingCustomizations.agencyId, context.agencyId))).returning();
  if (status === "APPROVED" || status === "MODIFIED") await updateBookingAmount(context, row.booking.id, data.priceChange);
  await createCustomizationActivity(context, { customizationId, action: `CUSTOMIZATION_${status}`, description: data.adminResponse ?? status, metadata: { priceChange: data.priceChange } });
  await queueWhatsAppText({ agencyId: context.agencyId, userId: context.userId, toNumber: row.customer.whatsapp ?? row.customer.mobile, message: `Your customization request for ${row.package?.title ?? row.booking.bookingNumber} is ${status.toLowerCase()}.` });
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: `CUSTOMIZATION_${status}`, entityType: "BookingCustomization", entityId: customizationId, oldValues: row.customization, newValues: updated });
  return updated;
}

export const approveCustomization = (context: CustomizationContext, id: string, data: { adminResponse?: string; priceChange?: number | null }) => review(context, id, "APPROVED", data);
export const rejectCustomization = (context: CustomizationContext, id: string, data: { adminResponse: string }) => review(context, id, "REJECTED", data);
export const modifyCustomization = (context: CustomizationContext, id: string, data: { adminResponse: string; requestDetails: Record<string, unknown>; priceChange?: number | null }) => review(context, id, "MODIFIED", data);

export async function updateCustomizationPrice(context: CustomizationContext, customizationId: string, data: { priceChange: number }) {
  const row = await getCustomizationById(context, customizationId);
  if (!row) throw new Error("Customization not found.");
  await updateBookingAmount(context, row.booking.id, data.priceChange);
  const [updated] = await db.update(bookingCustomizations).set({ priceChange: money(data.priceChange), updatedAt: new Date() }).where(and(eq(bookingCustomizations.id, customizationId), eq(bookingCustomizations.agencyId, context.agencyId))).returning();
  await createCustomizationActivity(context, { customizationId, action: CUSTOMIZATION_AUDIT_EVENTS.PRICE_UPDATED, description: "Price change updated", metadata: data });
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: CUSTOMIZATION_AUDIT_EVENTS.PRICE_UPDATED, entityType: "BookingCustomization", entityId: customizationId, newValues: updated });
  return updated;
}

export async function sendCustomizationWhatsapp(context: CustomizationContext, customizationId: string) {
  const row = await getCustomizationById(context, customizationId);
  if (!row) throw new Error("Customization not found.");
  const log = await queueWhatsAppText({ agencyId: context.agencyId, userId: context.userId, toNumber: row.customer.whatsapp ?? row.customer.mobile, message: `Hi ${row.customer.name}, your customization request status is ${row.customization.status}. Final price change: ${row.customization.priceChange ?? "0"}.` });
  await createCustomizationActivity(context, { customizationId, action: CUSTOMIZATION_AUDIT_EVENTS.WHATSAPP_SENT, description: "WhatsApp update queued", metadata: { logId: log.jobLogId ?? null } });
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: CUSTOMIZATION_AUDIT_EVENTS.WHATSAPP_SENT, entityType: "BookingCustomization", entityId: customizationId, newValues: { logId: log.jobLogId ?? null } });
  return log;
}

export const getCustomizationTimeline = (context: CustomizationContext, customizationId: string) => db.select().from(customizationActivities).where(and(eq(customizationActivities.agencyId, context.agencyId), eq(customizationActivities.customizationId, customizationId))).orderBy(desc(customizationActivities.createdAt));
export const listActivePackageAddons = (agencyId: string, packageId?: string) => db.select().from(packageAddons).where(and(eq(packageAddons.agencyId, agencyId), eq(packageAddons.isActive, true), isNull(packageAddons.deletedAt), packageId ? or(eq(packageAddons.packageId, packageId), isNull(packageAddons.packageId))! : isNull(packageAddons.packageId))).orderBy(asc(packageAddons.title));

export async function exportCustomizations(context: CustomizationContext, filters: CustomizationFilters = {}) {
  const result = await listCustomizations(context, { ...filters, page: 1, pageSize: 10000 });
  const lines = ["customerName,customerMobile,bookingNumber,packageTitle,requestType,priceChange,status,travelDate,createdAt"];
  for (const row of result.rows) lines.push([row.customerName, row.customerMobile, row.bookingNumber, row.packageTitle, row.requestType, row.priceChange, row.status, row.travelDate, row.createdAt].map(csv).join(","));
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: CUSTOMIZATION_AUDIT_EVENTS.EXPORTED, entityType: "BookingCustomization", newValues: { count: result.rows.length, filters } });
  return lines.join("\n");
}

export function formatCustomizationRequestDetails(details: Record<string, unknown>) {
  return Object.entries(details).filter(([, value]) => value !== undefined && value !== null && value !== "").map(([key, value]) => `${key}: ${Array.isArray(value) ? value.join(", ") : String(value)}`);
}
