import { and, eq, isNull, lte } from "drizzle-orm";
import { db } from "@/db";
import { agencies, agencySubscriptions, notifications, users } from "@/db/schema";
import { JOB_NAMES, QUEUE_NAMES } from "@/features/jobs/jobs.constants";
import { addJob } from "@/lib/queue";

export async function queueBillingExpiryCheck() {
  return addJob(QUEUE_NAMES.billing, JOB_NAMES.CHECK_SUBSCRIPTION_EXPIRY, {});
}

export async function checkSubscriptionExpiryJob() {
  const now = new Date();
  const expired = await db
    .select({ id: agencySubscriptions.id, agencyId: agencySubscriptions.agencyId })
    .from(agencySubscriptions)
    .where(and(lte(agencySubscriptions.expiresAt, now), eq(agencySubscriptions.status, "ACTIVE")));
  for (const subscription of expired) {
    await db.update(agencySubscriptions).set({ status: "EXPIRED", updatedAt: new Date() }).where(eq(agencySubscriptions.id, subscription.id));
    await db.update(agencies).set({ status: "EXPIRED", updatedAt: new Date() }).where(eq(agencies.id, subscription.agencyId));
  }
  return { expired: expired.length };
}

export async function sendExpiryWarningJob() {
  const warningDate = new Date();
  warningDate.setDate(warningDate.getDate() + 7);
  const expiring = await db
    .select({ agencyId: agencySubscriptions.agencyId })
    .from(agencySubscriptions)
    .where(and(lte(agencySubscriptions.expiresAt, warningDate), eq(agencySubscriptions.status, "ACTIVE")));
  let created = 0;
  for (const row of expiring) {
    const admins = await db.select({ id: users.id }).from(users).where(and(eq(users.agencyId, row.agencyId), eq(users.userRole, "AGENCY_ADMIN"), isNull(users.deletedAt)));
    if (!admins.length) continue;
    await db.insert(notifications).values(admins.map((admin) => ({ agencyId: row.agencyId, userId: admin.id, title: "Subscription expiring soon", message: "Your TravelCRM subscription is close to expiry.", type: "WARNING" as const })));
    created += admins.length;
  }
  return { warnings: created };
}

export async function createUsageSnapshotJob() {
  const rows = await db.select({ id: agencies.id }).from(agencies);
  return { snapshottedAgencies: rows.length };
}
