import { and, eq, isNull, sql } from "drizzle-orm";
import { db } from "@/db";
import { fileAssets, agencySubscriptions, subscriptionPlans } from "@/db/schema";
import type { FileContext } from "@/features/files/files.types";

export async function getAgencyStorageUsage(context: FileContext, agencyIdOverride?: string | null) {
  const agencyId = agencyIdOverride ?? context.agencyId;
  if (!agencyId) return { usedBytes: 0, fileCount: 0, usedMb: 0 };
  const [row] = await db.select({ totalBytes: sql<number>`coalesce(sum(${fileAssets.size}), 0)`, fileCount: sql<number>`count(${fileAssets.id})` }).from(fileAssets).where(and(eq(fileAssets.agencyId, agencyId), isNull(fileAssets.deletedAt)));
  return { usedBytes: Number(row?.totalBytes ?? 0), fileCount: Number(row?.fileCount ?? 0), usedMb: Number(row?.totalBytes ?? 0) / (1024 * 1024) };
}

export async function getAgencyStorageLimit(context: FileContext) {
  if (!context.agencyId) return null;
  const [subscription] = await db.select({ planId: agencySubscriptions.planId }).from(agencySubscriptions).where(eq(agencySubscriptions.agencyId, context.agencyId)).limit(1);
  if (!subscription) return null;
  const [plan] = await db.select().from(subscriptionPlans).where(eq(subscriptionPlans.id, subscription.planId)).limit(1);
  return plan?.storageLimitMb ?? null;
}

export async function createFileUsageTracker(context: FileContext) {
  const [usage, limitMb] = await Promise.all([getAgencyStorageUsage(context), getAgencyStorageLimit(context)]);
  return { usedBytes: usage.usedBytes, limitBytes: limitMb ? limitMb * 1024 * 1024 : null };
}
