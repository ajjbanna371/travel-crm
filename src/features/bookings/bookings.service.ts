import { randomUUID } from "crypto";
import { and, asc, count, desc, eq, gte, inArray, like, isNull, lte, or, sql, sum } from "drizzle-orm";
import { db } from "@/db";
import { agencies, auditLogs, bookingAssignments, bookings, customItineraries, customers, drivers, leadActivities, leads, packages, payments, quotations, users, vehicleCategories, vehicles, notifications } from "@/db/schema";
import { createAuditLog } from "@/lib/audit";
import { queueWhatsAppText } from "@/features/whatsapp/whatsapp.queue";
import { createQuotation } from "@/features/quotations/quotations.service";
import { BOOKING_AUDIT_EVENTS, BOOKING_EXPORT_COLUMNS, BOOKING_PAGE_SIZE, BOOKING_STATUS_TRANSITIONS } from "./bookings.constants";
import type { AddBookingPaymentInput, AssignBookingInput, BookingFiltersInput, CreateBookingInput, UpdateBookingBillingInput, UpdateBookingInput, UpdateBookingPaymentInput } from "./bookings.schema";
import type { Booking, BookingContext, BookingDetail, BookingFilters, BookingStatus } from "./bookings.types";
import type { QuotationLineItem } from "@/features/quotations/quotations.types";

function clean(value?: string | null) { return value && value.trim() ? value.trim() : null; }
function money(value: unknown) { return value === undefined || value === null || value === "" ? "0.00" : Number(value).toFixed(2); }
function csv(value: unknown) { const text = value instanceof Date ? value.toISOString() : String(value ?? ""); return `"${text.replace(/"/g, '""')}"`; }
function normalizeMoney(value: unknown) { return value === undefined || value === null || value === "" ? 0 : Number(value) || 0; }
function cleanBillingText(value: unknown) { return typeof value === "string" && value.trim() ? value.trim() : undefined; }
function dateOnly(value?: Date | null) { return value ? value.toISOString().slice(0, 10) : undefined; }

function whereBookings(context: BookingContext, filters: BookingFilters = {}) {
  const where = [eq(bookings.agencyId, context.agencyId), isNull(bookings.deletedAt)];
  if (filters.search) {
    const term = `%${filters.search}%`;
    where.push(or(like(bookings.bookingNumber, term), like(customers.name, term), like(customers.mobile, term), like(packages.title, term))!);
  }
  if (filters.bookingStatus) where.push(eq(bookings.bookingStatus, filters.bookingStatus));
  if (filters.paymentStatus) where.push(eq(bookings.paymentStatus, filters.paymentStatus));
  if (filters.tripStatus) where.push(eq(bookings.tripStatus, filters.tripStatus));
  if (filters.packageId) where.push(eq(bookings.packageId, filters.packageId));
  if (filters.assignedStaffId) where.push(eq(bookings.assignedStaffId, filters.assignedStaffId));
  if (filters.travelFrom) where.push(gte(bookings.travelDate, new Date(filters.travelFrom)));
  if (filters.travelTo) where.push(lte(bookings.travelDate, new Date(filters.travelTo)));
  if (filters.createdFrom) where.push(gte(bookings.createdAt, new Date(filters.createdFrom)));
  if (filters.createdTo) where.push(lte(bookings.createdAt, new Date(filters.createdTo)));
  return where;
}

function order(filters: BookingFilters) {
  const dir = filters.sortDir === "asc" ? asc : desc;
  const col = filters.sortBy === "travelDate" ? bookings.travelDate : filters.sortBy === "bookingAmount" ? bookings.bookingAmount : filters.sortBy === "bookingStatus" ? bookings.bookingStatus : bookings.createdAt;
  return dir(col);
}

export async function generateBookingNumber(context: BookingContext) {
  const date = new Date();
  const key = date.toISOString().slice(0, 10).replace(/-/g, "");
  const [row] = await db.select({ value: count(bookings.id) }).from(bookings).where(and(eq(bookings.agencyId, context.agencyId), like(bookings.bookingNumber, `BK-${key}-%`)));
  return `BK-${key}-${String(Number(row?.value ?? 0) + 1).padStart(4, "0")}`;
}

async function assertCustomer(context: BookingContext, customerId: string) {
  const [row] = await db.select({ id: customers.id }).from(customers).where(and(eq(customers.id, customerId), eq(customers.agencyId, context.agencyId), isNull(customers.deletedAt))).limit(1);
  if (!row) throw new Error("Customer must belong to this agency.");
}
async function assertPackage(context: BookingContext, packageId?: string | null) {
  if (!packageId) return;
  const [row] = await db.select({ id: packages.id }).from(packages).where(and(eq(packages.id, packageId), eq(packages.agencyId, context.agencyId), isNull(packages.deletedAt))).limit(1);
  if (!row) throw new Error("Package must belong to this agency.");
}
async function assertStaff(context: BookingContext, staffId?: string | null) {
  if (!staffId) return;
  const [row] = await db.select({ id: users.id }).from(users).where(and(eq(users.id, staffId), eq(users.agencyId, context.agencyId), isNull(users.deletedAt))).limit(1);
  if (!row) throw new Error("Assigned staff must belong to this agency.");
}
async function assertDriver(context: BookingContext, driverId?: string | null) {
  if (!driverId) return;
  const [row] = await db.select({ id: drivers.id }).from(drivers).where(and(eq(drivers.id, driverId), eq(drivers.agencyId, context.agencyId), isNull(drivers.deletedAt))).limit(1);
  if (!row) throw new Error("Assigned driver must belong to this agency.");
}
async function assertVehicle(context: BookingContext, vehicleId?: string | null) {
  if (!vehicleId) return;
  const [row] = await db.select({ id: vehicles.id }).from(vehicles).where(and(eq(vehicles.id, vehicleId), eq(vehicles.agencyId, context.agencyId), isNull(vehicles.deletedAt))).limit(1);
  if (!row) throw new Error("Assigned vehicle must belong to this agency.");
}
async function assertFinalItinerary(context: BookingContext, itineraryId?: string | null) {
  if (!itineraryId) return;
  const [row] = await db.select({ id: customItineraries.id }).from(customItineraries).where(and(eq(customItineraries.id, itineraryId), eq(customItineraries.agencyId, context.agencyId), isNull(customItineraries.deletedAt))).limit(1);
  if (!row) throw new Error("Custom itinerary must belong to this agency.");
}

type BookingAssignmentInput = {
  assignedDriverId?: string | null;
  assignedVehicleId?: string | null;
  assignedStaffId?: string | null;
  notes?: string | null;
};

const RESOURCE_BLOCKING_BOOKING_STATUSES = ["INQUIRY_RECEIVED", "UNDER_DISCUSSION", "QUOTATION_SENT", "CONFIRMED", "ADVANCE_PAID", "FULLY_PAID", "ASSIGNED", "ONGOING"] as const;
const RESOURCE_BLOCKING_TRIP_STATUSES = ["NOT_STARTED", "ON_THE_WAY", "PICKED_UP_CUSTOMER", "REACHED_DESTINATION", "DAY_COMPLETED"] as const;

function rangeEnd(travelDate: Date, returnDate?: Date | null) {
  return returnDate ?? travelDate;
}

function formatTripRange(travelDate: Date, returnDate?: Date | null) {
  const start = travelDate.toLocaleDateString("en-IN");
  const end = rangeEnd(travelDate, returnDate).toLocaleDateString("en-IN");
  return start === end ? start : `${start} to ${end}`;
}

async function assertResourcesAvailableForTrip(
  context: BookingContext,
  input: {
    travelDate: Date;
    returnDate?: Date | null;
    assignedDriverId?: string | null;
    assignedVehicleId?: string | null;
    excludeBookingId?: string | null;
  }
) {
  if (!input.assignedDriverId && !input.assignedVehicleId) return;

  const tripStart = input.travelDate;
  const tripEnd = rangeEnd(input.travelDate, input.returnDate);
  const conditions = [
    eq(bookings.agencyId, context.agencyId),
    isNull(bookings.deletedAt),
    lte(bookings.travelDate, tripEnd),
    gte(sql`coalesce(${bookings.returnDate}, ${bookings.travelDate})`, tripStart),
    inArray(bookings.bookingStatus, RESOURCE_BLOCKING_BOOKING_STATUSES),
    inArray(bookings.tripStatus, RESOURCE_BLOCKING_TRIP_STATUSES),
    or(
      input.assignedDriverId ? eq(bookings.assignedDriverId, input.assignedDriverId) : undefined,
      input.assignedVehicleId ? eq(bookings.assignedVehicleId, input.assignedVehicleId) : undefined
    )!
  ];

  if (input.excludeBookingId) conditions.push(sql`${bookings.id} <> ${input.excludeBookingId}`);

  const conflicts = await db
    .select({
      id: bookings.id,
      bookingNumber: bookings.bookingNumber,
      travelDate: bookings.travelDate,
      returnDate: bookings.returnDate,
      assignedDriverId: bookings.assignedDriverId,
      assignedVehicleId: bookings.assignedVehicleId,
      driverName: drivers.name,
      vehicleName: vehicles.name,
      vehicleNumber: vehicles.number
    })
    .from(bookings)
    .leftJoin(drivers, and(eq(bookings.assignedDriverId, drivers.id), eq(drivers.agencyId, context.agencyId)))
    .leftJoin(vehicles, and(eq(bookings.assignedVehicleId, vehicles.id), eq(vehicles.agencyId, context.agencyId)))
    .where(and(...conditions))
    .limit(5);

  const vehicleConflict = conflicts.find((row) => input.assignedVehicleId && row.assignedVehicleId === input.assignedVehicleId);
  const driverConflict = conflicts.find((row) => input.assignedDriverId && row.assignedDriverId === input.assignedDriverId);
  const messages = [];

  if (vehicleConflict) {
    const vehicle = [vehicleConflict.vehicleName, vehicleConflict.vehicleNumber].filter(Boolean).join(" ");
    messages.push(`${vehicle || "This vehicle"} is already booked for ${vehicleConflict.bookingNumber} (${formatTripRange(vehicleConflict.travelDate, vehicleConflict.returnDate)}).`);
  }
  if (driverConflict) {
    messages.push(`${driverConflict.driverName || "This driver"} is already booked for ${driverConflict.bookingNumber} (${formatTripRange(driverConflict.travelDate, driverConflict.returnDate)}).`);
  }
  if (messages.length) throw new Error(`${messages.join(" ")} Choose another vehicle or driver.`);
}

async function syncBookingAssignment(context: BookingContext, bookingId: string, data: BookingAssignmentInput) {
  const [existing] = await db.select({ id: bookingAssignments.id, driverId: bookingAssignments.driverId, vehicleId: bookingAssignments.vehicleId }).from(bookingAssignments).where(and(eq(bookingAssignments.bookingId, bookingId), eq(bookingAssignments.agencyId, context.agencyId))).limit(1);
  if (!data.assignedDriverId && !data.assignedVehicleId) {
    if (existing) await db.update(bookingAssignments).set({ driverId: null, vehicleId: null, staffId: data.assignedStaffId || null, status: "CANCELLED", changedAt: new Date(), notes: clean(data.notes), updatedAt: new Date() }).where(and(eq(bookingAssignments.id, existing.id), eq(bookingAssignments.agencyId, context.agencyId)));
    return;
  }
  const values = {
    agencyId: context.agencyId,
    bookingId,
    driverId: data.assignedDriverId || null,
    vehicleId: data.assignedVehicleId || null,
    staffId: data.assignedStaffId || null,
    status: "ASSIGNED" as const,
    changedAt: existing ? new Date() : null,
    notes: clean(data.notes)
  };
  if (existing) {
    await db.update(bookingAssignments).set({ ...values, updatedAt: new Date() }).where(and(eq(bookingAssignments.id, existing.id), eq(bookingAssignments.agencyId, context.agencyId)));
    if (existing.driverId !== data.assignedDriverId || existing.vehicleId !== data.assignedVehicleId) await notifyAssignedDriver(context, bookingId, data.assignedDriverId, true);
    return;
  }
  await db.insert(bookingAssignments).values(values);
  await notifyAssignedDriver(context, bookingId, data.assignedDriverId, false);
}

async function notifyAssignedDriver(context: BookingContext, bookingId: string, driverId?: string | null, changed = false) {
  if (!driverId) return;
  const [row] = await db.select({ userId: drivers.userId, driverName: drivers.name, bookingNumber: bookings.bookingNumber, customerName: customers.name, travelDate: bookings.travelDate }).from(drivers).innerJoin(bookings, and(eq(bookings.id, bookingId), eq(bookings.agencyId, context.agencyId))).innerJoin(customers, eq(bookings.customerId, customers.id)).where(and(eq(drivers.id, driverId), eq(drivers.agencyId, context.agencyId), isNull(drivers.deletedAt))).limit(1);
  if (!row?.userId) return;
  await db.insert(notifications).values({
    agencyId: context.agencyId,
    userId: row.userId,
    title: changed ? "Booking assignment changed" : "New booking assigned",
    message: `${row.bookingNumber} for ${row.customerName} is assigned to you on ${row.travelDate.toLocaleDateString("en-IN")}.`,
    type: "INFO",
    metadata: { bookingId, driverId }
  });
}

export async function listBookings(context: BookingContext, filters: BookingFilters = {}) {
  const page = filters.page ?? 1, pageSize = filters.pageSize ?? BOOKING_PAGE_SIZE;
  const where = whereBookings(context, filters);
  const [total] = await db.select({ value: count(bookings.id) }).from(bookings).innerJoin(customers, eq(bookings.customerId, customers.id)).leftJoin(packages, eq(bookings.packageId, packages.id)).where(and(...where));
  const rows = await db.select({
    id: bookings.id, bookingNumber: bookings.bookingNumber, customerName: customers.name, customerMobile: customers.mobile, packageTitle: packages.title,
    travelDate: bookings.travelDate, returnDate: bookings.returnDate, passengers: bookings.passengers, bookingAmount: bookings.bookingAmount, advanceAmount: bookings.advanceAmount, pendingAmount: bookings.pendingAmount,
    paymentStatus: bookings.paymentStatus, bookingStatus: bookings.bookingStatus, tripStatus: bookings.tripStatus,
    assignedDriverId: bookings.assignedDriverId, assignedVehicleId: bookings.assignedVehicleId, assignedStaffId: bookings.assignedStaffId,
    assignedStaffName: users.name, createdAt: bookings.createdAt
  }).from(bookings).innerJoin(customers, and(eq(bookings.customerId, customers.id), eq(customers.agencyId, context.agencyId))).leftJoin(packages, and(eq(bookings.packageId, packages.id), eq(packages.agencyId, context.agencyId))).leftJoin(users, and(eq(bookings.assignedStaffId, users.id), eq(users.agencyId, context.agencyId))).where(and(...where)).orderBy(order(filters)).limit(pageSize).offset((page - 1) * pageSize);
  return { rows, total: Number(total?.value ?? 0), page, pageSize };
}

export async function getBookingById(context: BookingContext, bookingId: string) {
  const [row] = await db.select({
    booking: {
      id: bookings.id,
      agencyId: bookings.agencyId,
      bookingNumber: bookings.bookingNumber,
      customerId: bookings.customerId,
      packageId: bookings.packageId,
      travelDate: bookings.travelDate,
      returnDate: bookings.returnDate,
      passengers: bookings.passengers,
      adults: bookings.adults,
      children: bookings.children,
      pickupLocation: bookings.pickupLocation,
      dropLocation: bookings.dropLocation,
      selectedVehicleCategoryId: bookings.selectedVehicleCategoryId,
      assignedVehicleId: bookings.assignedVehicleId,
      assignedDriverId: bookings.assignedDriverId,
      assignedStaffId: bookings.assignedStaffId,
      bookingAmount: bookings.bookingAmount,
      advanceAmount: bookings.advanceAmount,
      pendingAmount: bookings.pendingAmount,
      paymentStatus: bookings.paymentStatus,
      bookingStatus: bookings.bookingStatus,
      tripStatus: bookings.tripStatus,
      finalItineraryId: bookings.finalItineraryId,
      cancellationReason: bookings.cancellationReason,
      notes: bookings.notes,
      createdAt: bookings.createdAt,
      updatedAt: bookings.updatedAt,
      deletedAt: bookings.deletedAt
    },
    customer: customers,
    package: packages,
    customItinerary: customItineraries,
    assignedStaffName: users.name,
    assignedDriverName: drivers.name,
    assignedDriverMobile: drivers.mobile,
    assignedVehicleName: vehicles.name,
    assignedVehicleNumber: vehicles.number,
    billingDetails: bookings.billingDetails
  }).from(bookings).innerJoin(customers, and(eq(bookings.customerId, customers.id), eq(customers.agencyId, context.agencyId))).leftJoin(packages, and(eq(bookings.packageId, packages.id), eq(packages.agencyId, context.agencyId))).leftJoin(customItineraries, and(eq(bookings.finalItineraryId, customItineraries.id), eq(customItineraries.agencyId, context.agencyId))).leftJoin(users, and(eq(bookings.assignedStaffId, users.id), eq(users.agencyId, context.agencyId))).leftJoin(drivers, and(eq(bookings.assignedDriverId, drivers.id), eq(drivers.agencyId, context.agencyId))).leftJoin(vehicles, and(eq(bookings.assignedVehicleId, vehicles.id), eq(vehicles.agencyId, context.agencyId))).where(and(eq(bookings.id, bookingId), eq(bookings.agencyId, context.agencyId), isNull(bookings.deletedAt))).limit(1);
  if (!row) return null;
  const paymentRows = await db.select().from(payments).where(and(eq(payments.agencyId, context.agencyId), eq(payments.bookingId, bookingId))).orderBy(desc(payments.paymentDate));
  const billingDetails = row.billingDetails as Booking["billingDetails"];
  const paidAmount = paymentRows.filter((p) => p.status === "PAID").reduce((n, p) => n + Number(p.amount), 0);
  return { ...row.booking, billingDetails, customer: row.customer, package: row.package, customItinerary: row.customItinerary, assignedStaffName: row.assignedStaffName, assignedDriverName: row.assignedDriverName, assignedDriverMobile: row.assignedDriverMobile, assignedVehicleName: row.assignedVehicleName, assignedVehicleNumber: row.assignedVehicleNumber, payments: paymentRows, paidAmount };
}

export async function getBookingQuotations(context: BookingContext, bookingId: string) {
  await getBookingById(context, bookingId);
  return db.select({
    id: quotations.id,
    quotationNumber: quotations.quotationNumber,
    revisionNumber: quotations.revisionNumber,
    status: quotations.status,
    finalPrice: quotations.finalPrice,
    sentAt: quotations.sentAt,
    createdAt: quotations.createdAt
  }).from(quotations).where(and(eq(quotations.agencyId, context.agencyId), eq(quotations.bookingId, bookingId), isNull(quotations.deletedAt))).orderBy(desc(quotations.createdAt));
}

async function findOrCreateBookingLead(context: BookingContext, booking: BookingDetail) {
  const [existing] = await db.select({ id: leads.id }).from(leads).where(and(eq(leads.agencyId, context.agencyId), eq(leads.convertedBookingId, booking.id), isNull(leads.deletedAt))).limit(1);
  if (existing) return existing.id;
  const destination = booking.package?.destination || booking.customItinerary?.destinationCovered || booking.dropLocation || "Custom Tour";
  const [lead] = await db.insert(leads).values({
    agencyId: context.agencyId,
    name: booking.customer.name,
    phone: booking.customer.mobile,
    whatsapp: booking.customer.whatsapp ?? booking.customer.mobile,
    email: booking.customer.email,
    destination,
    pickupLocation: booking.pickupLocation,
    dropLocation: booking.dropLocation,
    travelDate: booking.travelDate,
    tripEndDate: booking.returnDate,
    persons: booking.passengers,
    adults: booking.adults,
    children: booking.children,
    budget: money(booking.bookingAmount),
    source: "CUSTOMER",
    assignedStaffId: booking.assignedStaffId,
    status: "QUOTATION_CREATED",
    notes: `Created from booking ${booking.bookingNumber} for full quotation.`,
    convertedCustomerId: booking.customerId,
    convertedBookingId: booking.id
  }).returning();
  await db.insert(leadActivities).values({ agencyId: context.agencyId, leadId: lead.id, userId: context.userId, action: "LEAD_CREATED", description: `Lead created from booking ${booking.bookingNumber}`, metadata: { bookingId: booking.id } });
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: "LEAD_CREATED_FROM_BOOKING", entityType: "Lead", entityId: lead.id, module: "BOOKINGS", newValues: { bookingId: booking.id } });
  return lead.id;
}

function bookingQuotationExtras(booking: BookingDetail): { hotelEstimate: number; transportEstimate: number; markup: number; items: QuotationLineItem[] } {
  const billing = booking.billingDetails;
  const hotelEstimate = normalizeMoney(billing?.hotelCharges);
  const transportEstimate = (normalizeMoney(billing?.totalKm) * normalizeMoney(billing?.ratePerKm)) + normalizeMoney(billing?.fastagCharges) + normalizeMoney(billing?.stateTaxes);
  const fixedExtras = [
    { label: "Other charges", amount: normalizeMoney(billing?.otherCharges) },
    ...(billing?.extraCharges ?? []).map((item) => ({ label: item.label, amount: normalizeMoney(item.amount) }))
  ].filter((item) => item.label && item.amount > 0);
  return {
    hotelEstimate,
    transportEstimate,
    markup: fixedExtras.reduce((sum, item) => sum + item.amount, 0),
    items: fixedExtras.map((item) => ({ type: "OTHER", description: item.label, amount: item.amount }))
  };
}

export async function createFullQuotationFromBooking(context: BookingContext, bookingId: string) {
  const booking = await getBookingById(context, bookingId);
  if (!booking) throw new Error("Booking not found.");
  const leadId = await findOrCreateBookingLead(context, booking);
  const extras = bookingQuotationExtras(booking);
  const packageEstimate = Number(booking.bookingAmount) || Number(booking.package?.finalPrice ?? booking.package?.startingPrice ?? 0);
  const quotation = await createQuotation(context, {
    leadId,
    bookingId: booking.id,
    selectedPackageId: booking.packageId ?? undefined,
    packageEstimate,
    hotelEstimate: extras.hotelEstimate,
    transportEstimate: extras.transportEstimate,
    activityEstimate: 0,
    taxRate: 5,
    discount: 0,
    markup: extras.markup,
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    notes: [
      `Created from booking ${booking.bookingNumber}.`,
      booking.package ? `Package: ${booking.package.title}` : null,
      booking.customItinerary ? `Custom itinerary: ${booking.customItinerary.title}` : null,
      `Travel: ${dateOnly(booking.travelDate)}${booking.returnDate ? ` to ${dateOnly(booking.returnDate)}` : ""}`,
      booking.notes
    ].filter(Boolean).join("\n"),
    lineItems: extras.items
  });
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: "BOOKING_QUOTATION_CREATED", entityType: "Booking", entityId: booking.id, module: "BOOKINGS", newValues: { quotationId: quotation.id } });
  return quotation;
}

export async function getBookingAgencyProfile(context: BookingContext) {
  const [row] = await db
    .select({
      name: agencies.name,
      address: agencies.address,
      city: agencies.city,
      state: agencies.state
    })
    .from(agencies)
    .where(and(eq(agencies.id, context.agencyId), isNull(agencies.deletedAt)))
    .limit(1);
  if (!row) return null;
  let extras = {
    logoUrl: null as string | null,
    businessEmail: null as string | null,
    businessPhone: null as string | null,
    websiteUrl: null as string | null,
    whatsappNumber: null as string | null,
    gstNumber: null as string | null,
    bankName: null as string | null,
    bankAccountNumber: null as string | null,
    bankIfscCode: null as string | null,
    bankBranchLocation: null as string | null
  };
  try {
    const [extra] = await db
      .select({
        logoUrl: agencies.logoUrl,
        businessEmail: agencies.businessEmail,
        businessPhone: agencies.businessPhone,
        websiteUrl: agencies.websiteUrl,
        whatsappNumber: agencies.whatsappNumber,
        gstNumber: agencies.gstNumber,
        bankName: agencies.bankName,
        bankAccountNumber: agencies.bankAccountNumber,
        bankIfscCode: agencies.bankIfscCode,
        bankBranchLocation: agencies.bankBranchLocation
      })
      .from(agencies)
      .where(eq(agencies.id, context.agencyId))
      .limit(1);
    if (extra) extras = extra;
  } catch {
    // Older databases may not have the extended agency profile columns yet.
  }
  return { ...row, ...extras };
}

export async function getBookingByNumber(context: BookingContext, bookingNumber: string) {
  const [row] = await db.select({ id: bookings.id }).from(bookings).where(and(eq(bookings.bookingNumber, bookingNumber), eq(bookings.agencyId, context.agencyId), isNull(bookings.deletedAt))).limit(1);
  return row ? getBookingById(context, row.id) : null;
}

function bookingValues(context: BookingContext, data: CreateBookingInput | UpdateBookingInput) {
  const bookingAmount = Number(data.bookingAmount ?? 0), advance = Number(data.advanceAmount ?? 0);
  return {
    agencyId: context.agencyId, customerId: data.customerId!, packageId: data.packageId || null, travelDate: new Date(data.travelDate!), returnDate: data.returnDate ? new Date(data.returnDate) : null,
    passengers: data.passengers!, adults: data.adults ?? data.passengers ?? 1, children: data.children ?? 0, pickupLocation: clean(data.pickupLocation), dropLocation: clean(data.dropLocation),
    selectedVehicleCategoryId: data.selectedVehicleCategoryId || null, assignedVehicleId: data.assignedVehicleId || null, assignedDriverId: data.assignedDriverId || null, assignedStaffId: data.assignedStaffId || null, finalItineraryId: data.finalItineraryId || null, bookingAmount: money(bookingAmount), advanceAmount: money(advance),
    pendingAmount: money(Math.max(bookingAmount - advance, 0)), paymentStatus: advance > 0 ? (advance >= bookingAmount ? "PAID" as const : "PARTIAL" as const) : data.paymentStatus ?? "PENDING",
    bookingStatus: data.bookingStatus ?? "INQUIRY_RECEIVED", tripStatus: data.tripStatus ?? "NOT_STARTED", notes: clean(data.notes)
  };
}

export async function createBooking(context: BookingContext, data: CreateBookingInput) {
  await assertCustomer(context, data.customerId); await assertPackage(context, data.packageId); await assertFinalItinerary(context, data.finalItineraryId); await assertDriver(context, data.assignedDriverId); await assertVehicle(context, data.assignedVehicleId); await assertStaff(context, data.assignedStaffId);
  const bookingNumber = await generateBookingNumber(context);
  const bookingId = randomUUID();
  const values = bookingValues(context, data);
  await assertResourcesAvailableForTrip(context, {
    travelDate: values.travelDate,
    returnDate: values.returnDate,
    assignedDriverId: values.assignedDriverId,
    assignedVehicleId: values.assignedVehicleId
  });
  await db.execute(sql`
    insert into ${bookings} (
      ${bookings.id},
      ${bookings.agencyId},
      ${bookings.bookingNumber},
      ${bookings.customerId},
      ${bookings.packageId},
      ${bookings.travelDate},
      ${bookings.returnDate},
      ${bookings.passengers},
      ${bookings.adults},
      ${bookings.children},
      ${bookings.pickupLocation},
      ${bookings.dropLocation},
      ${bookings.selectedVehicleCategoryId},
      ${bookings.assignedVehicleId},
      ${bookings.assignedDriverId},
      ${bookings.assignedStaffId},
      ${bookings.bookingAmount},
      ${bookings.advanceAmount},
      ${bookings.pendingAmount},
      ${bookings.paymentStatus},
      ${bookings.bookingStatus},
      ${bookings.tripStatus},
      ${bookings.finalItineraryId},
      ${bookings.cancellationReason},
      ${bookings.notes}
    ) values (
      ${bookingId},
      ${context.agencyId},
      ${bookingNumber},
      ${values.customerId},
      ${values.packageId},
      ${values.travelDate},
      ${values.returnDate},
      ${values.passengers},
      ${values.adults},
      ${values.children},
      ${values.pickupLocation},
      ${values.dropLocation},
      ${values.selectedVehicleCategoryId},
      ${values.assignedVehicleId},
      ${values.assignedDriverId},
      ${values.assignedStaffId},
      ${values.bookingAmount},
      ${values.advanceAmount},
      ${values.pendingAmount},
      ${values.paymentStatus},
      ${values.bookingStatus},
      ${values.tripStatus},
      ${values.finalItineraryId},
      ${null},
      ${values.notes}
    )
  `);
  const booking = await getBookingById(context, bookingId);
  if (!booking) throw new Error("Booking creation failed.");
  await syncBookingAssignment(context, bookingId, data);
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: BOOKING_AUDIT_EVENTS.CREATED, entityType: "Booking", entityId: bookingId, newValues: booking });
  return booking;
}

export async function updateBooking(context: BookingContext, bookingId: string, data: UpdateBookingInput) {
  const old = await getBookingById(context, bookingId); if (!old) throw new Error("Booking not found.");
  const merged = { ...old, ...data, customerId: data.customerId ?? old.customerId, travelDate: data.travelDate ?? old.travelDate.toISOString(), passengers: data.passengers ?? old.passengers } as CreateBookingInput;
  await assertCustomer(context, merged.customerId); await assertPackage(context, merged.packageId); await assertFinalItinerary(context, merged.finalItineraryId); await assertDriver(context, merged.assignedDriverId); await assertVehicle(context, merged.assignedVehicleId); await assertStaff(context, merged.assignedStaffId);
  const values = bookingValues(context, merged);
  await assertResourcesAvailableForTrip(context, {
    travelDate: values.travelDate,
    returnDate: values.returnDate,
    assignedDriverId: values.assignedDriverId,
    assignedVehicleId: values.assignedVehicleId,
    excludeBookingId: bookingId
  });
  await db.update(bookings).set({ ...values, updatedAt: new Date() }).where(and(eq(bookings.id, bookingId), eq(bookings.agencyId, context.agencyId), isNull(bookings.deletedAt)));
  const booking = await getBookingById(context, bookingId);
  if (!booking) throw new Error("Booking update failed.");
  await syncBookingAssignment(context, bookingId, merged);
  await recalculateBookingPaymentStatus(context, bookingId);
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: BOOKING_AUDIT_EVENTS.UPDATED, entityType: "Booking", entityId: bookingId, oldValues: old, newValues: booking });
  return booking;
}

export async function assignBooking(context: BookingContext, bookingId: string, data: AssignBookingInput) {
  const old = await getBookingById(context, bookingId);
  if (!old) throw new Error("Booking not found.");
  await assertDriver(context, data.assignedDriverId);
  await assertVehicle(context, data.assignedVehicleId);
  await assertStaff(context, data.assignedStaffId);
  await assertResourcesAvailableForTrip(context, {
    travelDate: old.travelDate,
    returnDate: old.returnDate,
    assignedDriverId: data.assignedDriverId,
    assignedVehicleId: data.assignedVehicleId,
    excludeBookingId: bookingId
  });
  await db
    .update(bookings)
    .set({
      assignedDriverId: data.assignedDriverId || null,
      assignedVehicleId: data.assignedVehicleId || null,
      assignedStaffId: data.assignedStaffId || null,
      updatedAt: new Date()
    })
    .where(and(eq(bookings.id, bookingId), eq(bookings.agencyId, context.agencyId), isNull(bookings.deletedAt)))
  const booking = await getBookingById(context, bookingId);
  if (!booking) throw new Error("Booking assignment failed.");
  await syncBookingAssignment(context, bookingId, {
    assignedDriverId: data.assignedDriverId || null,
    assignedVehicleId: data.assignedVehicleId || null,
    assignedStaffId: data.assignedStaffId || null,
    notes: old.notes
  });
  await createAuditLog({
    agencyId: context.agencyId,
    userId: context.userId,
    action: BOOKING_AUDIT_EVENTS.UPDATED,
    entityType: "Booking",
    entityId: bookingId,
    oldValues: {
      assignedDriverId: old.assignedDriverId,
      assignedVehicleId: old.assignedVehicleId,
      assignedStaffId: old.assignedStaffId
    },
    newValues: {
      assignedDriverId: booking.assignedDriverId,
      assignedVehicleId: booking.assignedVehicleId,
      assignedStaffId: booking.assignedStaffId
    }
  });
  return booking;
}

export async function updateBookingBilling(context: BookingContext, bookingId: string, data: UpdateBookingBillingInput) {
  const old = await getBookingById(context, bookingId); if (!old) throw new Error("Booking not found.");
  const extraCharges = (data.extraCharges ?? [])
    .map((item) => ({ label: cleanBillingText(item.label), amount: normalizeMoney(item.amount) }))
    .filter((item) => item.label && item.amount > 0) as { label: string; amount: number }[];
  const totalKm = normalizeMoney(data.totalKm);
  const ratePerKm = normalizeMoney(data.ratePerKm);
  const fastagCharges = normalizeMoney(data.fastagCharges);
  const stateTaxes = normalizeMoney(data.stateTaxes);
  const hotelCharges = normalizeMoney(data.hotelCharges);
  const otherCharges = normalizeMoney(data.otherCharges);
  const calculatedTotal = (totalKm * ratePerKm) + fastagCharges + stateTaxes + hotelCharges + otherCharges + extraCharges.reduce((sum, item) => sum + item.amount, 0);
  const billingDetails = {
    billingNo: cleanBillingText(data.billingNo),
    billingDate: cleanBillingText(data.billingDate),
    packageName: cleanBillingText(data.packageName),
    packageDetails: cleanBillingText(data.packageDetails),
    vehicleType: cleanBillingText(data.vehicleType),
    vehicleName: cleanBillingText(data.vehicleName),
    vehicleNumber: cleanBillingText(data.vehicleNumber),
    driverName: cleanBillingText(data.driverName),
    travellers: data.travellers ?? undefined,
    totalKm: totalKm || undefined,
    ratePerKm: ratePerKm || undefined,
    fastagCharges: fastagCharges || undefined,
    stateTaxes: stateTaxes || undefined,
    hotelCharges: hotelCharges || undefined,
    otherCharges: otherCharges || undefined,
    extraCharges,
    totalCharges: calculatedTotal,
    bankName: cleanBillingText(data.bankName),
    bankAccountNumber: cleanBillingText(data.bankAccountNumber),
    bankIfscCode: cleanBillingText(data.bankIfscCode),
    bankBranchLocation: cleanBillingText(data.bankBranchLocation),
    signatureImageUrl: cleanBillingText(data.signatureImageUrl),
    termsAndConditions: cleanBillingText(data.termsAndConditions)
  };
  await db
    .update(bookings)
    .set({ billingDetails, updatedAt: new Date() })
    .where(and(eq(bookings.id, bookingId), eq(bookings.agencyId, context.agencyId), isNull(bookings.deletedAt)))
  const booking = await getBookingById(context, bookingId);
  if (!booking) throw new Error("Billing update failed.");
  await createAuditLog({
    agencyId: context.agencyId,
    userId: context.userId,
    action: BOOKING_AUDIT_EVENTS.UPDATED,
    entityType: "Booking",
    entityId: bookingId,
    oldValues: old.billingDetails,
    newValues: billingDetails
  });
  return booking;
}

export async function softDeleteBooking(context: BookingContext, bookingId: string) {
  const old = await getBookingById(context, bookingId); if (!old) throw new Error("Booking not found.");
  await db.update(bookings).set({ deletedAt: new Date(), updatedAt: new Date() }).where(and(eq(bookings.id, bookingId), eq(bookings.agencyId, context.agencyId), isNull(bookings.deletedAt)));
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: BOOKING_AUDIT_EVENTS.DELETED, entityType: "Booking", entityId: bookingId, oldValues: old });
}

export async function updateBookingStatus(context: BookingContext, bookingId: string, status: BookingStatus, tripStatus?: string) {
  const old = await getBookingById(context, bookingId); if (!old) throw new Error("Booking not found.");
  if (!BOOKING_STATUS_TRANSITIONS[old.bookingStatus].includes(status) && old.bookingStatus !== status) throw new Error("Invalid booking status transition.");
  if (status === "ASSIGNED" && (!old.assignedDriverId || !old.assignedVehicleId)) throw new Error("Select both driver and vehicle before marking the booking assigned.");
  await db.update(bookings).set({ bookingStatus: status, tripStatus: tripStatus as any ?? old.tripStatus, updatedAt: new Date() }).where(and(eq(bookings.id, bookingId), eq(bookings.agencyId, context.agencyId)));
  const booking = await getBookingById(context, bookingId);
  if (!booking) throw new Error("Booking status update failed.");
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: old.tripStatus !== booking.tripStatus ? BOOKING_AUDIT_EVENTS.TRIP_STATUS_CHANGED : BOOKING_AUDIT_EVENTS.STATUS_CHANGED, entityType: "Booking", entityId: bookingId, oldValues: { bookingStatus: old.bookingStatus, tripStatus: old.tripStatus }, newValues: { bookingStatus: booking.bookingStatus, tripStatus: booking.tripStatus } });
  return booking;
}

export async function cancelBooking(context: BookingContext, bookingId: string, reason: string) {
  const old = await getBookingById(context, bookingId); if (!old) throw new Error("Booking not found.");
  await db.update(bookings).set({ bookingStatus: "CANCELLED", tripStatus: old.tripStatus === "NOT_STARTED" ? "NOT_STARTED" : old.tripStatus, cancellationReason: reason, updatedAt: new Date() }).where(and(eq(bookings.id, bookingId), eq(bookings.agencyId, context.agencyId)));
  const booking = await getBookingById(context, bookingId);
  if (!booking) throw new Error("Booking cancellation failed.");
  await db.insert(notifications).values({ agencyId: context.agencyId, title: "Booking cancelled", message: `${old.bookingNumber} was cancelled.`, type: "WARNING", metadata: { bookingId } });
  await queueWhatsAppText({
    agencyId: context.agencyId,
    userId: context.userId,
    toNumber: old.customer.whatsapp ?? old.customer.mobile,
    message: `Your booking ${old.bookingNumber} has been cancelled.`
  });
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: BOOKING_AUDIT_EVENTS.CANCELLED, entityType: "Booking", entityId: bookingId, oldValues: old, newValues: { reason } });
  return booking;
}

export async function recalculateBookingPaymentStatus(context: BookingContext, bookingId: string) {
  const booking = await getBookingById(context, bookingId); if (!booking) throw new Error("Booking not found.");
  const [paid] = await db.select({ total: sql<string>`coalesce(sum(case when ${payments.status} = 'PAID' then ${payments.amount} else 0 end), 0)`, refunds: sql<number>`sum(case when ${payments.status} = 'REFUNDED' then 1 else 0 end)` }).from(payments).where(and(eq(payments.agencyId, context.agencyId), eq(payments.bookingId, bookingId)));
  const totalPaid = Number(paid?.total ?? 0), amount = Number(booking.bookingAmount ?? 0);
  const status = Number(paid?.refunds ?? 0) > 0 ? "REFUNDED" : totalPaid <= 0 ? "PENDING" : totalPaid >= amount ? "PAID" : "PARTIAL";
  await db.update(bookings).set({ advanceAmount: money(totalPaid), pendingAmount: money(Math.max(amount - totalPaid, 0)), paymentStatus: status as any, updatedAt: new Date() }).where(and(eq(bookings.id, bookingId), eq(bookings.agencyId, context.agencyId)));
  const updated = await getBookingById(context, bookingId);
  if (!updated) throw new Error("Booking payment status update failed.");
  return updated;
}

export async function addBookingPayment(context: BookingContext, bookingId: string, data: AddBookingPaymentInput) {
  const booking = await getBookingById(context, bookingId); if (!booking) throw new Error("Booking not found.");
  const [payment] = await db.insert(payments).values({ agencyId: context.agencyId, bookingId, amount: money(data.amount), mode: data.mode, status: data.status, transactionId: clean(data.transactionId), paymentDate: data.paymentDate ? new Date(data.paymentDate) : new Date(), notes: clean(data.notes) }).returning();
  await recalculateBookingPaymentStatus(context, bookingId);
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: BOOKING_AUDIT_EVENTS.PAYMENT_ADDED, entityType: "Booking", entityId: bookingId, newValues: payment });
  return payment;
}

export async function updateBookingPayment(context: BookingContext, paymentId: string, data: UpdateBookingPaymentInput) {
  const [old] = await db.select().from(payments).where(and(eq(payments.id, paymentId), eq(payments.agencyId, context.agencyId))).limit(1); if (!old) throw new Error("Payment not found.");
  await getBookingById(context, old.bookingId);
  const [payment] = await db.update(payments).set({ amount: money(data.amount ?? old.amount), mode: data.mode ?? old.mode, status: data.status ?? old.status, transactionId: data.transactionId === undefined ? old.transactionId : clean(data.transactionId), paymentDate: data.paymentDate ? new Date(data.paymentDate) : old.paymentDate, notes: data.notes === undefined ? old.notes : clean(data.notes), updatedAt: new Date() }).where(and(eq(payments.id, paymentId), eq(payments.agencyId, context.agencyId))).returning();
  await recalculateBookingPaymentStatus(context, old.bookingId);
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: BOOKING_AUDIT_EVENTS.PAYMENT_UPDATED, entityType: "Booking", entityId: old.bookingId, oldValues: old, newValues: payment });
  return payment;
}

export async function deleteBookingPayment(context: BookingContext, paymentId: string) {
  const [old] = await db.select().from(payments).where(and(eq(payments.id, paymentId), eq(payments.agencyId, context.agencyId))).limit(1); if (!old) throw new Error("Payment not found.");
  await db.delete(payments).where(and(eq(payments.id, paymentId), eq(payments.agencyId, context.agencyId)));
  await recalculateBookingPaymentStatus(context, old.bookingId);
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: BOOKING_AUDIT_EVENTS.PAYMENT_DELETED, entityType: "Booking", entityId: old.bookingId, oldValues: old });
}

export async function getBookingTimeline(context: BookingContext, bookingId: string) {
  await getBookingById(context, bookingId);
  return db.select().from(auditLogs).where(and(eq(auditLogs.agencyId, context.agencyId), eq(auditLogs.entityType, "Booking"), eq(auditLogs.entityId, bookingId))).orderBy(desc(auditLogs.createdAt)).limit(50);
}

export async function getBookingStats(context: BookingContext) {
  const [row] = await db.select({ total: count(bookings.id), pending: sql<number>`sum(case when ${bookings.bookingStatus} in ('INQUIRY_RECEIVED','UNDER_DISCUSSION','QUOTATION_SENT') then 1 else 0 end)`, confirmed: sql<number>`sum(case when ${bookings.bookingStatus} in ('CONFIRMED','ADVANCE_PAID','FULLY_PAID') then 1 else 0 end)`, completed: sql<number>`sum(case when ${bookings.bookingStatus} = 'COMPLETED' then 1 else 0 end)`, cancelled: sql<number>`sum(case when ${bookings.bookingStatus} = 'CANCELLED' then 1 else 0 end)` }).from(bookings).where(and(eq(bookings.agencyId, context.agencyId), isNull(bookings.deletedAt)));
  return { total: Number(row?.total ?? 0), pending: Number(row?.pending ?? 0), confirmed: Number(row?.confirmed ?? 0), completed: Number(row?.completed ?? 0), cancelled: Number(row?.cancelled ?? 0) };
}

export async function exportBookings(context: BookingContext, filters: BookingFiltersInput) {
  const result = await listBookings(context, { ...filters, page: 1, pageSize: 10000 });
  const lines = [BOOKING_EXPORT_COLUMNS.join(",")];
  for (const row of result.rows) lines.push(BOOKING_EXPORT_COLUMNS.map((column) => csv(row[column as keyof typeof row])).join(","));
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: BOOKING_AUDIT_EVENTS.EXPORTED, entityType: "Booking", newValues: { filters, count: result.rows.length } });
  return lines.join("\n");
}

export const getCustomerOptions = (context: BookingContext) => db.select({ id: customers.id, name: customers.name, mobile: customers.mobile }).from(customers).where(and(eq(customers.agencyId, context.agencyId), isNull(customers.deletedAt))).orderBy(asc(customers.name));
export const getPackageOptions = (context: BookingContext) => db.select({ id: packages.id, title: packages.title, finalPrice: packages.finalPrice }).from(packages).where(and(eq(packages.agencyId, context.agencyId), isNull(packages.deletedAt))).orderBy(asc(packages.title));
export const getStaffOptions = (context: BookingContext) => db.select({ id: users.id, name: users.name }).from(users).where(and(eq(users.agencyId, context.agencyId), isNull(users.deletedAt))).orderBy(asc(users.name));
export const getVehicleCategoryOptions = (context: BookingContext) => db.select({ id: vehicleCategories.id, name: vehicleCategories.name }).from(vehicleCategories).where(eq(vehicleCategories.agencyId, context.agencyId)).orderBy(asc(vehicleCategories.name));
export const getDriverAssignmentOptions = (context: BookingContext) => db.select({ id: drivers.id, name: drivers.name, mobile: drivers.mobile, status: drivers.status, assignedVehicleId: drivers.assignedVehicleId }).from(drivers).where(and(eq(drivers.agencyId, context.agencyId), isNull(drivers.deletedAt))).orderBy(asc(drivers.name));
export const getVehicleAssignmentOptions = (context: BookingContext) => db.select({ id: vehicles.id, name: vehicles.name, number: vehicles.number, status: vehicles.status }).from(vehicles).where(and(eq(vehicles.agencyId, context.agencyId), isNull(vehicles.deletedAt))).orderBy(asc(vehicles.name));
export const getCustomItineraryOptions = (context: BookingContext) => db.select({ id: customItineraries.id, title: customItineraries.title, duration: customItineraries.duration, destinationCovered: customItineraries.destinationCovered, status: customItineraries.status }).from(customItineraries).where(and(eq(customItineraries.agencyId, context.agencyId), isNull(customItineraries.deletedAt))).orderBy(asc(customItineraries.title));

export async function listTripResourceSchedule(context: BookingContext, filters: { from?: Date; to?: Date } = {}) {
  const now = new Date();
  const from = filters.from ?? new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const to = filters.to ?? new Date(from.getFullYear(), from.getMonth(), from.getDate() + 60, 23, 59, 59, 999);

  return db
    .select({
      bookingId: bookings.id,
      bookingNumber: bookings.bookingNumber,
      customerName: customers.name,
      customerMobile: customers.mobile,
      packageTitle: packages.title,
      travelDate: bookings.travelDate,
      returnDate: bookings.returnDate,
      pickupLocation: bookings.pickupLocation,
      dropLocation: bookings.dropLocation,
      bookingStatus: bookings.bookingStatus,
      tripStatus: bookings.tripStatus,
      driverName: drivers.name,
      driverMobile: drivers.mobile,
      vehicleName: vehicles.name,
      vehicleNumber: vehicles.number
    })
    .from(bookings)
    .innerJoin(customers, and(eq(bookings.customerId, customers.id), eq(customers.agencyId, context.agencyId)))
    .leftJoin(packages, and(eq(bookings.packageId, packages.id), eq(packages.agencyId, context.agencyId)))
    .leftJoin(drivers, and(eq(bookings.assignedDriverId, drivers.id), eq(drivers.agencyId, context.agencyId)))
    .leftJoin(vehicles, and(eq(bookings.assignedVehicleId, vehicles.id), eq(vehicles.agencyId, context.agencyId)))
    .where(
      and(
        eq(bookings.agencyId, context.agencyId),
        isNull(bookings.deletedAt),
        lte(bookings.travelDate, to),
        gte(sql`coalesce(${bookings.returnDate}, ${bookings.travelDate})`, from),
        inArray(bookings.bookingStatus, RESOURCE_BLOCKING_BOOKING_STATUSES),
        inArray(bookings.tripStatus, RESOURCE_BLOCKING_TRIP_STATUSES),
        or(sql`${bookings.assignedDriverId} is not null`, sql`${bookings.assignedVehicleId} is not null`)!
      )
    )
    .orderBy(asc(bookings.travelDate), asc(bookings.bookingNumber));
}
