import { and, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { fastagAccounts, fastagTransactions, notifications, vehicles } from "@/db/schema";
import { JOB_NAMES, QUEUE_NAMES } from "@/features/jobs/jobs.constants";
import { addJob } from "@/lib/queue";
import { fetchFastagProviderTransactions } from "./fastag.provider";

export async function queueFastagSync(payload: { agencyId?: string; fastagAccountId?: string; from?: string; to?: string }) {
  return addJob(QUEUE_NAMES.fastag, payload.fastagAccountId ? JOB_NAMES.SYNC_FASTAG_ACCOUNT : JOB_NAMES.SYNC_ALL_FASTAG_ACCOUNTS, payload);
}

export async function syncFastagAccountJob(payload: Record<string, unknown>) {
  const agencyId = String(payload.agencyId ?? "");
  const fastagAccountId = String(payload.fastagAccountId ?? "");
  const [account] = await db
    .select({ account: fastagAccounts, vehicleNumber: vehicles.number })
    .from(fastagAccounts)
    .innerJoin(vehicles, and(eq(fastagAccounts.vehicleId, vehicles.id), eq(vehicles.agencyId, agencyId), isNull(vehicles.deletedAt)))
    .where(and(eq(fastagAccounts.id, fastagAccountId), eq(fastagAccounts.agencyId, agencyId)))
    .limit(1);
  if (!account) throw new Error("FASTag account not found for agency.");
  const result = await importFastagProviderData(account.account, account.vehicleNumber, dateFromPayload(payload.from), dateFromPayload(payload.to));
  return { synced: 1, ...result };
}

export async function syncAllFastagAccountsJob(payload: Record<string, unknown>) {
  const agencyId = payload.agencyId ? String(payload.agencyId) : undefined;
  const rows = agencyId
    ? await db.select({ account: fastagAccounts, vehicleNumber: vehicles.number }).from(fastagAccounts).innerJoin(vehicles, and(eq(fastagAccounts.vehicleId, vehicles.id), eq(vehicles.agencyId, agencyId), isNull(vehicles.deletedAt))).where(and(eq(fastagAccounts.agencyId, agencyId), eq(fastagAccounts.isActive, true)))
    : await db.select({ account: fastagAccounts, vehicleNumber: vehicles.number }).from(fastagAccounts).innerJoin(vehicles, and(eq(fastagAccounts.vehicleId, vehicles.id), isNull(vehicles.deletedAt))).where(eq(fastagAccounts.isActive, true));
  let imported = 0;
  for (const row of rows) {
    const result = await importFastagProviderData(row.account, row.vehicleNumber, dateFromPayload(payload.from), dateFromPayload(payload.to));
    imported += result.imported;
  }
  return { synced: rows.length, imported };
}

export async function fastagLowBalanceCheckJob(payload: Record<string, unknown>) {
  const agencyId = payload.agencyId ? String(payload.agencyId) : undefined;
  const rows = agencyId
    ? await db.select().from(fastagAccounts).where(and(eq(fastagAccounts.agencyId, agencyId), eq(fastagAccounts.isActive, true)))
    : await db.select().from(fastagAccounts).where(eq(fastagAccounts.isActive, true));
  const low = rows.filter((row) => Number(row.currentBalance) <= 500);
  if (low.length) {
    await db.insert(notifications).values(low.map((row) => ({ agencyId: row.agencyId, title: "FASTag low balance", message: `FASTag ${row.fastagId} has low balance.`, type: "WARNING" as const, metadata: { fastagAccountId: row.id } })));
  }
  return { checked: rows.length, lowBalance: low.length };
}

async function importFastagProviderData(account: typeof fastagAccounts.$inferSelect, vehicleNumber: string, from?: Date, to?: Date) {
  const response = await fetchFastagProviderTransactions({ vehicleNumber, fastagId: account.fastagId, provider: account.provider, from, to });
  let imported = 0;
  for (const row of response.transactions) {
    if (row.providerTransactionId) {
      const [existing] = await db
        .select({ id: fastagTransactions.id })
        .from(fastagTransactions)
        .where(and(eq(fastagTransactions.agencyId, account.agencyId), eq(fastagTransactions.fastagAccountId, account.id), eq(fastagTransactions.providerTransactionId, row.providerTransactionId)))
        .limit(1);
      if (existing) continue;
    }
    await db.insert(fastagTransactions).values({
      agencyId: account.agencyId,
      fastagAccountId: account.id,
      vehicleId: account.vehicleId,
      amount: row.amount.toFixed(2),
      tollPlaza: row.tollPlaza,
      transactionDate: row.transactionDate,
      providerTransactionId: row.providerTransactionId,
      rawPayload: { source: "api", paymentMode: "FASTAG_DEDUCTION", balanceDeducted: true, provider: account.provider, ...row.rawPayload }
    });
    imported += 1;
  }
  await db.update(fastagAccounts).set({ currentBalance: response.currentBalance === null || response.currentBalance === undefined ? account.currentBalance : response.currentBalance.toFixed(2), lastSyncedAt: new Date(), updatedAt: new Date() }).where(eq(fastagAccounts.id, account.id));
  return { imported };
}

function dateFromPayload(value: unknown) {
  if (!value) return undefined;
  const date = new Date(String(value));
  return Number.isNaN(date.getTime()) ? undefined : date;
}
