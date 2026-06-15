import { and, count, desc, eq, gte, isNull, like, lte, or, sql } from "drizzle-orm";
import { db } from "@/db";
import { fastagAccounts, fastagTransactions, vehicles } from "@/db/schema";
import { createAuditLog } from "@/lib/audit";
import { queueFastagSync, fastagLowBalanceCheckJob } from "./fastag.queue";
import { FASTAG_AUDIT_EVENTS } from "./fastag.constants";
import { requestHighwayFastagOtp, verifyHighwayFastagOtp } from "./fastag.provider";
import type { CreateFastagAccountByVehicleNumberInput, CreateFastagAccountInput, CreateFastagTransactionInput, FastagFiltersInput, RequestFastagOtpInput, UpdateFastagAccountInput, VerifyFastagOtpInput } from "./fastag.schema";
import type { FastagContext } from "./fastag.types";

const money = (value: unknown) => Number(value ?? 0).toFixed(2);
const clean = (value?: string | null) => value && value.trim() ? value.trim() : null;
const csv = (value: unknown) => `"${(value instanceof Date ? value.toISOString() : String(value ?? "")).replace(/"/g, '""')}"`;

async function assertVehicle(context: FastagContext, vehicleId: string) {
  const [vehicle] = await db.select({ id: vehicles.id, fastagId: vehicles.fastagId }).from(vehicles).where(and(eq(vehicles.id, vehicleId), eq(vehicles.agencyId, context.agencyId), isNull(vehicles.deletedAt))).limit(1);
  if (!vehicle) throw new Error("Vehicle must belong to this agency.");
  return vehicle;
}

async function assertVehicleByNumber(context: FastagContext, vehicleNumber: string) {
  const normalized = vehicleNumber.trim().toUpperCase().replace(/\s+/g, "");
  const [vehicle] = await db
    .select({ id: vehicles.id, fastagId: vehicles.fastagId, number: vehicles.number })
    .from(vehicles)
    .where(and(eq(vehicles.agencyId, context.agencyId), sql`upper(replace(${vehicles.number}, ' ', '')) = ${normalized}`, isNull(vehicles.deletedAt)))
    .limit(1);
  if (!vehicle) throw new Error("Vehicle number not found in this agency. Add the vehicle first, then link FASTag.");
  return vehicle;
}

async function assertAccount(context: FastagContext, accountId: string) {
  const [account] = await db.select().from(fastagAccounts).where(and(eq(fastagAccounts.id, accountId), eq(fastagAccounts.agencyId, context.agencyId))).limit(1);
  if (!account) throw new Error("FASTag account not found.");
  return account;
}

function accountWhere(context: FastagContext, filters: FastagFiltersInput = {}) {
  const where = [eq(fastagAccounts.agencyId, context.agencyId)];
  if (filters.search) {
    const term = `%${filters.search}%`;
    where.push(or(like(fastagAccounts.fastagId, term), like(fastagAccounts.provider, term), like(vehicles.name, term), like(vehicles.number, term))!);
  }
  if (filters.active) where.push(eq(fastagAccounts.isActive, filters.active === "true"));
  return where;
}

export async function listFastagAccounts(context: FastagContext, filters: FastagFiltersInput = {}) {
  const where = accountWhere(context, filters);
  return db.select({
    id: fastagAccounts.id,
    vehicleId: fastagAccounts.vehicleId,
    vehicleName: vehicles.name,
    vehicleNumber: vehicles.number,
    fastagId: fastagAccounts.fastagId,
    provider: fastagAccounts.provider,
    currentBalance: fastagAccounts.currentBalance,
    lastSyncedAt: fastagAccounts.lastSyncedAt,
    isActive: fastagAccounts.isActive,
    transactionsCount: count(fastagTransactions.id),
    createdAt: fastagAccounts.createdAt
  }).from(fastagAccounts).innerJoin(vehicles, and(eq(fastagAccounts.vehicleId, vehicles.id), eq(vehicles.agencyId, context.agencyId), isNull(vehicles.deletedAt))).leftJoin(fastagTransactions, and(eq(fastagTransactions.fastagAccountId, fastagAccounts.id), eq(fastagTransactions.agencyId, context.agencyId))).where(and(...where)).groupBy(fastagAccounts.id, vehicles.id).orderBy(desc(fastagAccounts.createdAt));
}

export async function getFastagDashboard(context: FastagContext) {
  const [summary] = await db.select({ totalAccounts: count(fastagAccounts.id), balance: sql<string>`coalesce(sum(${fastagAccounts.currentBalance}), 0)`, lowBalance: sql<number>`sum(case when ${fastagAccounts.currentBalance} <= 500 and ${fastagAccounts.isActive} = true then 1 else 0 end)` }).from(fastagAccounts).where(eq(fastagAccounts.agencyId, context.agencyId));
  return { totalAccounts: Number(summary?.totalAccounts ?? 0), balance: Number(summary?.balance ?? 0), lowBalance: Number(summary?.lowBalance ?? 0) };
}

export async function createFastagAccount(context: FastagContext, data: CreateFastagAccountInput) {
  await assertVehicle(context, data.vehicleId);
  const [account] = await db.insert(fastagAccounts).values({ agencyId: context.agencyId, vehicleId: data.vehicleId, fastagId: data.fastagId, provider: data.provider, currentBalance: money(data.currentBalance), isActive: data.isActive }).returning();
  await db.update(vehicles).set({ fastagId: data.fastagId, updatedAt: new Date() }).where(and(eq(vehicles.id, data.vehicleId), eq(vehicles.agencyId, context.agencyId)));
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: FASTAG_AUDIT_EVENTS.ACCOUNT_CREATED, entityType: "FASTagAccount", entityId: account.id, newValues: account });
  return account;
}

export async function createFastagAccountByVehicleNumber(context: FastagContext, data: CreateFastagAccountByVehicleNumberInput) {
  const vehicle = await assertVehicleByNumber(context, data.vehicleNumber);
  return createFastagAccount(context, { ...data, vehicleId: vehicle.id });
}

export async function updateFastagAccount(context: FastagContext, data: UpdateFastagAccountInput) {
  const old = await assertAccount(context, data.id);
  await assertVehicle(context, data.vehicleId);
  const [account] = await db.update(fastagAccounts).set({ vehicleId: data.vehicleId, fastagId: data.fastagId, provider: data.provider, currentBalance: money(data.currentBalance), isActive: data.isActive, updatedAt: new Date() }).where(and(eq(fastagAccounts.id, data.id), eq(fastagAccounts.agencyId, context.agencyId))).returning();
  await db.update(vehicles).set({ fastagId: data.fastagId, updatedAt: new Date() }).where(and(eq(vehicles.id, data.vehicleId), eq(vehicles.agencyId, context.agencyId)));
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: FASTAG_AUDIT_EVENTS.ACCOUNT_UPDATED, entityType: "FASTagAccount", entityId: data.id, oldValues: old, newValues: account });
  return account;
}

export async function deactivateFastagAccount(context: FastagContext, accountId: string) {
  const old = await assertAccount(context, accountId);
  const [account] = await db.update(fastagAccounts).set({ isActive: false, updatedAt: new Date() }).where(and(eq(fastagAccounts.id, accountId), eq(fastagAccounts.agencyId, context.agencyId))).returning();
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: FASTAG_AUDIT_EVENTS.ACCOUNT_DEACTIVATED, entityType: "FASTagAccount", entityId: accountId, oldValues: old, newValues: account });
  return account;
}

export async function listFastagTransactions(context: FastagContext, filters: Pick<FastagFiltersInput, "accountId" | "from" | "to"> & { limit?: number } = {}) {
  const where = [eq(fastagTransactions.agencyId, context.agencyId)];
  if (filters.accountId) where.push(eq(fastagTransactions.fastagAccountId, filters.accountId));
  if (filters.from) where.push(gte(fastagTransactions.transactionDate, startOfDay(filters.from)));
  if (filters.to) where.push(lte(fastagTransactions.transactionDate, endOfDay(filters.to)));
  return db.select({
    id: fastagTransactions.id,
    fastagAccountId: fastagTransactions.fastagAccountId,
    fastagId: fastagAccounts.fastagId,
    provider: fastagAccounts.provider,
    vehicleName: vehicles.name,
    vehicleNumber: vehicles.number,
    amount: fastagTransactions.amount,
    tollPlaza: fastagTransactions.tollPlaza,
    transactionDate: fastagTransactions.transactionDate,
    providerTransactionId: fastagTransactions.providerTransactionId,
    rawPayload: fastagTransactions.rawPayload
  }).from(fastagTransactions).innerJoin(fastagAccounts, and(eq(fastagTransactions.fastagAccountId, fastagAccounts.id), eq(fastagAccounts.agencyId, context.agencyId))).innerJoin(vehicles, and(eq(fastagTransactions.vehicleId, vehicles.id), eq(vehicles.agencyId, context.agencyId))).where(and(...where)).orderBy(desc(fastagTransactions.transactionDate)).limit(filters.limit ?? 100);
}

export async function exportFastagReceipt(context: FastagContext, filters: Pick<FastagFiltersInput, "accountId" | "from" | "to">) {
  if (!filters.accountId) throw new Error("Select a FASTag account.");
  if (!filters.from || !filters.to) throw new Error("Select receipt from and to dates.");
  const account = await assertAccount(context, filters.accountId);
  const rows = await listFastagTransactions(context, { ...filters, limit: 10000 });
  const total = rows.reduce((sum, row) => sum + Number(row.amount), 0);
  const fastagTotal = rows.reduce((sum, row) => sum + (transactionMode(row.rawPayload) === "FASTAG_DEDUCTION" ? Number(row.amount) : 0), 0);
  const manualTotal = rows.reduce((sum, row) => sum + (transactionMode(row.rawPayload) === "DRIVER_PAID" ? Number(row.amount) : 0), 0);
  const dailyTotals = new Map<string, { count: number; amount: number }>();
  for (const row of rows) {
    const key = datePart(row.transactionDate);
    const current = dailyTotals.get(key) ?? { count: 0, amount: 0 };
    dailyTotals.set(key, { count: current.count + 1, amount: current.amount + Number(row.amount) });
  }
  const lines = [
    ["FASTag Vehicle Date-wise Bill"].map(csv).join(","),
    ["FASTag ID", account.fastagId].map(csv).join(","),
    ["Provider", account.provider].map(csv).join(","),
    ["Current Balance", account.currentBalance].map(csv).join(","),
    ["From", startOfDay(filters.from)].map(csv).join(","),
    ["To", endOfDay(filters.to)].map(csv).join(","),
    ["Total Toll Payments", money(total)].map(csv).join(","),
    ["FASTag Deducted", money(fastagTotal)].map(csv).join(","),
    ["Driver Paid Manually", money(manualTotal)].map(csv).join(","),
    "",
    ["Daily Summary"].map(csv).join(","),
    ["Date", "Transactions", "Amount"].map(csv).join(","),
    ...Array.from(dailyTotals.entries()).sort(([a], [b]) => a.localeCompare(b)).map(([date, value]) => [date, value.count, money(value.amount)].map(csv).join(",")),
    "",
    ["Date & Time", "Vehicle", "FASTag ID", "Provider", "Toll Plaza", "Payment Mode", "Amount", "Provider Ref", "Driver", "Notes"].map(csv).join(",")
  ];
  for (const row of rows) {
    const payload = payloadObject(row.rawPayload);
    lines.push([
      row.transactionDate,
      `${row.vehicleName} ${row.vehicleNumber}`,
      row.fastagId,
      row.provider,
      row.tollPlaza,
      transactionMode(row.rawPayload) === "DRIVER_PAID" ? "Driver paid manually" : "FASTag deduction",
      row.amount,
      row.providerTransactionId,
      payload.driverName,
      payload.notes
    ].map(csv).join(","));
  }
  const filename = `fastag-bill-${account.fastagId}-${datePart(filters.from)}-to-${datePart(filters.to)}.csv`;
  return { csv: lines.join("\n"), filename, count: rows.length };
}

export async function createFastagTransaction(context: FastagContext, data: CreateFastagTransactionInput) {
  const account = await assertAccount(context, data.fastagAccountId);
  const isFastagDeduction = data.paymentMode === "FASTAG_DEDUCTION";
  const [tx] = await db.insert(fastagTransactions).values({
    agencyId: context.agencyId,
    fastagAccountId: account.id,
    vehicleId: account.vehicleId,
    amount: money(data.amount),
    tollPlaza: data.tollPlaza,
    transactionDate: data.transactionDate,
    providerTransactionId: clean(data.providerTransactionId),
    rawPayload: {
      source: "manual",
      paymentMode: data.paymentMode,
      balanceDeducted: isFastagDeduction,
      driverName: clean(data.driverName),
      notes: clean(data.notes)
    }
  }).returning();
  if (isFastagDeduction) {
    const nextBalance = Math.max(Number(account.currentBalance) - Number(data.amount), 0);
    await db.update(fastagAccounts).set({ currentBalance: money(nextBalance), updatedAt: new Date() }).where(and(eq(fastagAccounts.id, account.id), eq(fastagAccounts.agencyId, context.agencyId)));
  }
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: FASTAG_AUDIT_EVENTS.TRANSACTION_CREATED, entityType: "FASTagTransaction", entityId: tx.id, newValues: tx });
  return tx;
}

export async function clearFastagTransactions(context: FastagContext, filters: Pick<FastagFiltersInput, "accountId" | "from" | "to"> = {}) {
  const where = [eq(fastagTransactions.agencyId, context.agencyId)];
  if (filters.accountId) {
    await assertAccount(context, filters.accountId);
    where.push(eq(fastagTransactions.fastagAccountId, filters.accountId));
  }
  if (filters.from) where.push(gte(fastagTransactions.transactionDate, startOfDay(filters.from)));
  if (filters.to) where.push(lte(fastagTransactions.transactionDate, endOfDay(filters.to)));
  const deleted = await db.delete(fastagTransactions).where(and(...where)).returning({ id: fastagTransactions.id });
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: "FASTAG_TRANSACTIONS_CLEARED", entityType: "FASTagTransaction", newValues: { filters, count: deleted.length } });
  return { count: deleted.length };
}

export async function requestFastagOtpLogin(context: FastagContext, data: RequestFastagOtpInput) {
  await assertVehicleByNumber(context, data.vehicleNumber);
  const response = await requestHighwayFastagOtp(normalizeVehicleNumber(data.vehicleNumber));
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: "FASTAG_OTP_REQUESTED", entityType: "FASTagAccount", newValues: { vehicleNumber: normalizeVehicleNumber(data.vehicleNumber), requestId: response.requestId, maskedMobile: response.maskedMobile } });
  return response;
}

export async function verifyFastagOtpAndImport(context: FastagContext, data: VerifyFastagOtpInput) {
  const vehicle = await assertVehicleByNumber(context, data.vehicleNumber);
  const response = await verifyHighwayFastagOtp({
    vehicleNumber: normalizeVehicleNumber(data.vehicleNumber),
    otp: data.otp,
    requestId: data.requestId,
    from: data.from,
    to: data.to
  });
  const [existing] = await db
    .select()
    .from(fastagAccounts)
    .where(and(eq(fastagAccounts.agencyId, context.agencyId), eq(fastagAccounts.vehicleId, vehicle.id), eq(fastagAccounts.fastagId, response.fastagId)))
    .limit(1);
  const account = existing
    ? (await db.update(fastagAccounts).set({ provider: response.provider, currentBalance: money(response.currentBalance ?? existing.currentBalance), isActive: true, lastSyncedAt: new Date(), updatedAt: new Date() }).where(and(eq(fastagAccounts.id, existing.id), eq(fastagAccounts.agencyId, context.agencyId))).returning())[0]
    : (await db.insert(fastagAccounts).values({ agencyId: context.agencyId, vehicleId: vehicle.id, fastagId: response.fastagId, provider: response.provider, currentBalance: money(response.currentBalance ?? 0), isActive: true, lastSyncedAt: new Date() }).returning())[0];
  await db.update(vehicles).set({ fastagId: response.fastagId, updatedAt: new Date() }).where(and(eq(vehicles.id, vehicle.id), eq(vehicles.agencyId, context.agencyId)));
  const imported = await importProviderTransactions(context, account, response.transactions);
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: "FASTAG_OTP_VERIFIED", entityType: "FASTagAccount", entityId: account.id, newValues: { vehicleNumber: vehicle.number, imported } });
  return { accountId: account.id, imported };
}

export async function syncFastag(context: FastagContext, accountId?: string, filters: Pick<FastagFiltersInput, "from" | "to"> = {}) {
  if (accountId) await assertAccount(context, accountId);
  const job = await queueFastagSync({ agencyId: context.agencyId, fastagAccountId: accountId, from: filters.from?.toISOString(), to: filters.to?.toISOString() });
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: FASTAG_AUDIT_EVENTS.SYNC_QUEUED, entityType: "FASTagAccount", entityId: accountId ?? null, newValues: job });
  return job;
}

export async function runFastagLowBalanceCheck(context: FastagContext) {
  const result = await fastagLowBalanceCheckJob({ agencyId: context.agencyId });
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: FASTAG_AUDIT_EVENTS.LOW_BALANCE_CHECKED, entityType: "FASTagAccount", newValues: result });
  return result;
}

function startOfDay(value: Date) {
  const date = new Date(value);
  date.setHours(0, 0, 0, 0);
  return date;
}

function endOfDay(value: Date) {
  const date = new Date(value);
  date.setHours(23, 59, 59, 999);
  return date;
}

function datePart(value: Date) {
  return value.toISOString().slice(0, 10);
}

function payloadObject(value: unknown) {
  return value && typeof value === "object" ? value as Record<string, unknown> : {};
}

function transactionMode(value: unknown) {
  return payloadObject(value).paymentMode === "DRIVER_PAID" ? "DRIVER_PAID" : "FASTAG_DEDUCTION";
}

function normalizeVehicleNumber(value: string) {
  return value.trim().toUpperCase().replace(/\s+/g, "");
}

async function importProviderTransactions(context: FastagContext, account: typeof fastagAccounts.$inferSelect, rows: Awaited<ReturnType<typeof verifyHighwayFastagOtp>>["transactions"]) {
  let imported = 0;
  for (const row of rows) {
    if (row.providerTransactionId) {
      const [existing] = await db.select({ id: fastagTransactions.id }).from(fastagTransactions).where(and(eq(fastagTransactions.agencyId, context.agencyId), eq(fastagTransactions.fastagAccountId, account.id), eq(fastagTransactions.providerTransactionId, row.providerTransactionId))).limit(1);
      if (existing) continue;
    }
    await db.insert(fastagTransactions).values({
      agencyId: context.agencyId,
      fastagAccountId: account.id,
      vehicleId: account.vehicleId,
      amount: money(row.amount),
      tollPlaza: row.tollPlaza,
      transactionDate: row.transactionDate,
      providerTransactionId: row.providerTransactionId,
      rawPayload: { source: "otp_api", paymentMode: "FASTAG_DEDUCTION", balanceDeducted: true, ...row.rawPayload }
    });
    imported += 1;
  }
  return imported;
}
