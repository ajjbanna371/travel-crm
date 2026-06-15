import { and, asc, count, desc, eq, gte, like, isNull, lte, or, sql, sum } from "drizzle-orm";
import { db } from "@/db";
import { auditLogs, bookings, customerDocuments, customers, fileAssets, payments, whatsappLogs } from "@/db/schema";
import { createAuditLog } from "@/lib/audit";
import { deleteFile } from "@/lib/storage";
import { CUSTOMER_EXPORT_COLUMNS, CUSTOMER_PAGE_SIZE } from "./customers.constants";
import type { CreateCustomerInput, CustomerFiltersInput, UpdateCustomerInput, UploadCustomerDocumentInput } from "./customers.schema";
import type { CustomerContext, CustomerFilters } from "./customers.types";

function clean(value: string | null | undefined) {
  return value && value.trim() ? value.trim() : null;
}

function csv(value: unknown) {
  const text = value instanceof Date ? value.toISOString() : String(value ?? "");
  return `"${text.replace(/"/g, '""')}"`;
}

function conditions(context: CustomerContext, filters: CustomerFilters = {}) {
  const where = [eq(customers.agencyId, context.agencyId), isNull(customers.deletedAt)];
  if (filters.search) {
    const search = `%${filters.search}%`;
    where.push(or(like(customers.name, search), like(customers.mobile, search), like(customers.whatsapp, search), like(customers.email, search), like(customers.city, search))!);
  }
  if (filters.status) where.push(eq(customers.status, filters.status));
  if (filters.customerType) where.push(eq(customers.customerType, filters.customerType));
  if (filters.leadSource) where.push(eq(customers.leadSource, filters.leadSource));
  if (filters.city) where.push(like(customers.city, `%${filters.city}%`));
  if (filters.state) where.push(like(customers.state, `%${filters.state}%`));
  if (filters.country) where.push(like(customers.country, `%${filters.country}%`));
  if (filters.from) where.push(gte(customers.createdAt, filters.from));
  if (filters.to) where.push(lte(customers.createdAt, filters.to));
  return where;
}

function order(filters: CustomerFilters) {
  const dir = filters.sortDir === "asc" ? asc : desc;
  const column = filters.sortBy === "name" ? customers.name : filters.sortBy === "city" ? customers.city : filters.sortBy === "status" ? customers.status : customers.createdAt;
  return dir(column);
}

export async function listCustomers(context: CustomerContext, filters: CustomerFilters = {}) {
  const page = filters.page ?? 1;
  const pageSize = filters.pageSize ?? CUSTOMER_PAGE_SIZE;
  const where = conditions(context, filters);
  const [total] = await db.select({ value: count(customers.id) }).from(customers).where(and(...where));
  const rows = await db
    .select({
      id: customers.id,
      name: customers.name,
      mobile: customers.mobile,
      whatsapp: customers.whatsapp,
      email: customers.email,
      businessName: customers.businessName,
      partnerType: customers.partnerType,
      preferredCommunication: customers.preferredCommunication,
      preferredVehicleType: customers.preferredVehicleType,
      city: customers.city,
      state: customers.state,
      country: customers.country,
      customerType: customers.customerType,
      leadSource: customers.leadSource,
      status: customers.status,
      createdAt: customers.createdAt,
      bookingsCount: sql<number>`count(distinct ${bookings.id})`,
      totalPaid: sql<string>`coalesce(sum(case when ${payments.status} = 'PAID' then ${payments.amount} else 0 end), 0)`
    })
    .from(customers)
    .leftJoin(bookings, and(eq(bookings.customerId, customers.id), eq(bookings.agencyId, context.agencyId), isNull(bookings.deletedAt)))
    .leftJoin(payments, and(eq(payments.bookingId, bookings.id), eq(payments.agencyId, context.agencyId)))
    .where(and(...where))
    .groupBy(customers.id)
    .orderBy(order(filters))
    .limit(pageSize)
    .offset((page - 1) * pageSize);
  return { rows, total: Number(total?.value ?? 0), page, pageSize };
}

export async function getCustomerById(context: CustomerContext, customerId: string) {
  const [base] = await db
    .select({
      id: customers.id,
      agencyId: customers.agencyId,
      name: customers.name,
      mobile: customers.mobile,
      whatsapp: customers.whatsapp,
      email: customers.email,
      address: customers.address,
      city: customers.city,
      state: customers.state,
      country: customers.country,
      idProofUrl: customers.idProofUrl,
      customerType: customers.customerType,
      leadSource: customers.leadSource,
      status: customers.status,
      notes: customers.notes,
      createdAt: customers.createdAt,
      updatedAt: customers.updatedAt,
      deletedAt: customers.deletedAt
    })
    .from(customers)
    .where(and(eq(customers.id, customerId), eq(customers.agencyId, context.agencyId), isNull(customers.deletedAt)))
    .limit(1);
  if (!base) return null;
  let extras = {
    businessName: null as string | null,
    partnerType: "OTHER" as typeof customers.$inferSelect.partnerType,
    preferredCommunication: "WHATSAPP" as typeof customers.$inferSelect.preferredCommunication,
    preferredVehicleType: null as string | null
  };
  try {
    const [extra] = await db
      .select({
        businessName: customers.businessName,
        partnerType: customers.partnerType,
        preferredCommunication: customers.preferredCommunication,
        preferredVehicleType: customers.preferredVehicleType
      })
      .from(customers)
      .where(and(eq(customers.id, customerId), eq(customers.agencyId, context.agencyId), isNull(customers.deletedAt)))
      .limit(1);
    if (extra) extras = extra;
  } catch {
    // Older databases may not have the extended customer fields yet.
  }
  return { ...base, ...extras };
}

export async function createCustomer(context: CustomerContext, data: CreateCustomerInput) {
  const [customer] = await db
    .insert(customers)
    .values({
      agencyId: context.agencyId,
      name: data.name,
      mobile: data.mobile,
      whatsapp: clean(data.whatsapp) ?? data.mobile,
      email: clean(data.email),
      address: clean(data.address),
      city: clean(data.city),
      state: clean(data.state),
      country: clean(data.country),
      idProofUrl: clean(data.idProofUrl),
      businessName: clean(data.businessName),
      partnerType: data.partnerType,
      preferredCommunication: data.preferredCommunication,
      preferredVehicleType: clean(data.preferredVehicleType),
      customerType: data.customerType,
      leadSource: data.leadSource,
      status: data.status,
      notes: clean(data.notes)
    })
    .returning();
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: "CUSTOMER_CREATED", entityType: "Customer", entityId: customer.id, newValues: customer });
  return customer;
}

export async function updateCustomer(context: CustomerContext, customerId: string, data: UpdateCustomerInput) {
  const old = await getCustomerById(context, customerId);
  if (!old) throw new Error("Customer not found.");
  const [customer] = await db
    .update(customers)
    .set({
      name: data.name,
      mobile: data.mobile,
      whatsapp: data.whatsapp === "" ? data.mobile : data.whatsapp,
      email: clean(data.email),
      address: clean(data.address),
      city: clean(data.city),
      state: clean(data.state),
      country: clean(data.country),
      idProofUrl: clean(data.idProofUrl),
      businessName: clean(data.businessName),
      partnerType: data.partnerType,
      preferredCommunication: data.preferredCommunication,
      preferredVehicleType: clean(data.preferredVehicleType),
      customerType: data.customerType,
      leadSource: data.leadSource,
      status: data.status,
      notes: clean(data.notes),
      updatedAt: new Date()
    })
    .where(and(eq(customers.id, customerId), eq(customers.agencyId, context.agencyId), isNull(customers.deletedAt)))
    .returning();
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: "CUSTOMER_UPDATED", entityType: "Customer", entityId: customerId, oldValues: old, newValues: customer });
  if (old.status !== customer.status) {
    await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: "CUSTOMER_STATUS_CHANGED", entityType: "Customer", entityId: customerId, oldValues: { status: old.status }, newValues: { status: customer.status } });
  }
  return customer;
}

export async function softDeleteCustomer(context: CustomerContext, customerId: string) {
  const old = await getCustomerById(context, customerId);
  if (!old) throw new Error("Customer not found.");
  await db.update(customers).set({ deletedAt: new Date(), updatedAt: new Date() }).where(and(eq(customers.id, customerId), eq(customers.agencyId, context.agencyId), isNull(customers.deletedAt)));
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: "CUSTOMER_DELETED", entityType: "Customer", entityId: customerId, oldValues: old });
}

export async function getCustomerDocuments(context: CustomerContext, customerId: string) {
  await assertCustomer(context, customerId);
  return db.select().from(customerDocuments).where(and(eq(customerDocuments.agencyId, context.agencyId), eq(customerDocuments.customerId, customerId))).orderBy(desc(customerDocuments.createdAt));
}

export async function addCustomerDocument(
  context: CustomerContext,
  data: UploadCustomerDocumentInput & {
    fileUrl: string;
    fileType?: string | null;
    storageKey?: string;
    bucket?: string;
    visibility?: "PUBLIC" | "PRIVATE";
    mimeType?: string;
    size?: number;
    checksum?: string | null;
  }
) {
  await assertCustomer(context, data.customerId);
  const [document] = await db.insert(customerDocuments).values({ agencyId: context.agencyId, customerId: data.customerId, title: data.title, fileUrl: data.fileUrl, fileType: data.fileType ?? null }).returning();
  await db.insert(fileAssets).values({
    agencyId: context.agencyId,
    uploadedById: context.userId,
    type: "CUSTOMER_DOCUMENT",
    fileName: data.title,
    fileUrl: data.fileUrl,
    storageKey: data.storageKey ?? data.fileUrl,
    bucket: data.bucket ?? (process.env.STORAGE_BUCKET || "travel-crm"),
    visibility: data.visibility ?? "PRIVATE",
    mimeType: data.mimeType ?? data.fileType ?? "application/octet-stream",
    size: data.size ?? 0,
    checksum: data.checksum ?? null,
    metadata: { customerId: data.customerId, customerDocumentId: document.id }
  });
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: "CUSTOMER_DOCUMENT_UPLOADED", entityType: "Customer", entityId: data.customerId, newValues: document });
  return document;
}

export async function deleteCustomerDocument(context: CustomerContext, documentId: string) {
  const [document] = await db.select().from(customerDocuments).where(and(eq(customerDocuments.id, documentId), eq(customerDocuments.agencyId, context.agencyId))).limit(1);
  if (!document) throw new Error("Document not found.");
  await db.delete(customerDocuments).where(and(eq(customerDocuments.id, documentId), eq(customerDocuments.agencyId, context.agencyId)));
  await db.update(fileAssets).set({ deletedAt: new Date(), updatedAt: new Date() }).where(and(eq(fileAssets.agencyId, context.agencyId), eq(fileAssets.fileUrl, document.fileUrl), isNull(fileAssets.deletedAt)));
  await deleteFile(document.fileUrl);
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: "CUSTOMER_DOCUMENT_DELETED", entityType: "Customer", entityId: document.customerId, oldValues: document });
}

export async function getCustomerBookingHistory(context: CustomerContext, customerId: string) {
  await assertCustomer(context, customerId);
  return db.select({ id: bookings.id, bookingNumber: bookings.bookingNumber, travelDate: bookings.travelDate, bookingAmount: bookings.bookingAmount, paymentStatus: bookings.paymentStatus, bookingStatus: bookings.bookingStatus, createdAt: bookings.createdAt }).from(bookings).where(and(eq(bookings.agencyId, context.agencyId), eq(bookings.customerId, customerId), isNull(bookings.deletedAt))).orderBy(desc(bookings.createdAt)).limit(20);
}

export async function getCustomerPaymentHistory(context: CustomerContext, customerId: string) {
  await assertCustomer(context, customerId);
  return db.select({ id: payments.id, bookingNumber: bookings.bookingNumber, amount: payments.amount, mode: payments.mode, status: payments.status, paymentDate: payments.paymentDate }).from(payments).innerJoin(bookings, eq(payments.bookingId, bookings.id)).where(and(eq(payments.agencyId, context.agencyId), eq(bookings.agencyId, context.agencyId), eq(bookings.customerId, customerId))).orderBy(desc(payments.paymentDate)).limit(20);
}

export async function getCustomerCommunicationHistory(context: CustomerContext, customerId: string) {
  const customer = await assertCustomer(context, customerId);
  const phones = [customer.mobile, customer.whatsapp].filter(Boolean) as string[];
  if (!phones.length) return [];
  return db.select().from(whatsappLogs).where(and(eq(whatsappLogs.agencyId, context.agencyId), or(...phones.map((phone) => eq(whatsappLogs.toNumber, phone)))!)).orderBy(desc(whatsappLogs.createdAt)).limit(20);
}

export async function getCustomerStats(context: CustomerContext) {
  const [row] = await db.select({ total: count(customers.id), converted: sql<number>`sum(case when ${customers.status} = 'CONVERTED' then 1 else 0 end)`, inactive: sql<number>`sum(case when ${customers.status} = 'INACTIVE' then 1 else 0 end)` }).from(customers).where(and(eq(customers.agencyId, context.agencyId), isNull(customers.deletedAt)));
  return { total: Number(row?.total ?? 0), converted: Number(row?.converted ?? 0), inactive: Number(row?.inactive ?? 0) };
}

export async function exportCustomers(context: CustomerContext, filters: CustomerFilters = {}) {
  const result = await listCustomers(context, { ...filters, page: 1, pageSize: 10000 });
  const lines = [CUSTOMER_EXPORT_COLUMNS.join(",")];
  for (const row of result.rows) {
    lines.push(CUSTOMER_EXPORT_COLUMNS.map((column) => csv(row[column as keyof typeof row])).join(","));
  }
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: "CUSTOMER_EXPORTED", entityType: "Customer", newValues: { filters, count: result.rows.length } });
  return lines.join("\n");
}

export async function getCustomerTimeline(context: CustomerContext, customerId: string) {
  await assertCustomer(context, customerId);
  return db.select().from(auditLogs).where(and(eq(auditLogs.agencyId, context.agencyId), eq(auditLogs.entityType, "Customer"), eq(auditLogs.entityId, customerId))).orderBy(desc(auditLogs.createdAt)).limit(30);
}

async function assertCustomer(context: CustomerContext, customerId: string) {
  const customer = await getCustomerById(context, customerId);
  if (!customer) throw new Error("Customer not found.");
  return customer;
}
