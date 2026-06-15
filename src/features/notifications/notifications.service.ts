import { and, count, desc, eq, inArray, isNull, lte, or } from "drizzle-orm";
import { db } from "@/db";
import { agencies, notifications, users } from "@/db/schema";

export type NotificationContext = {
  agencyId: string;
  userId: string;
  userRole: "AGENCY_ADMIN" | "STAFF" | "DRIVER";
};

type NotificationScope = {
  agencyId: string;
  userId: string;
};

export async function listAgencyNotifications(context: NotificationContext, filters: { status?: "all" | "unread" | "read"; page?: number; pageSize?: number } = {}) {
  const page = filters.page ?? 1;
  const pageSize = filters.pageSize ?? 25;
  const visibleWhere = notificationScope(context);
  const where = [...visibleWhere];
  if (filters.status === "unread") where.push(eq(notifications.isRead, false));
  if (filters.status === "read") where.push(eq(notifications.isRead, true));

  const [total] = await db.select({ value: count(notifications.id) }).from(notifications).where(and(...where));
  const [unread] = await db.select({ value: count(notifications.id) }).from(notifications).where(and(...visibleWhere, eq(notifications.isRead, false)));
  const rows = await db.select({
    id: notifications.id,
    title: notifications.title,
    message: notifications.message,
    type: notifications.type,
    isRead: notifications.isRead,
    metadata: notifications.metadata,
    createdAt: notifications.createdAt,
    readAt: notifications.readAt,
    userId: notifications.userId
  }).from(notifications).where(and(...where)).orderBy(desc(notifications.createdAt)).limit(pageSize).offset((page - 1) * pageSize);

  return { rows, total: Number(total?.value ?? 0), unread: Number(unread?.value ?? 0), page, pageSize };
}

export async function markNotificationRead(context: NotificationContext, notificationId: string) {
  const visibleWhere = notificationScope(context);
  const [row] = await db.update(notifications).set({ isRead: true, readAt: new Date() }).where(and(eq(notifications.id, notificationId), ...visibleWhere)).returning({ id: notifications.id });
  if (!row) throw new Error("Notification not found.");
  return row;
}

export async function markAllNotificationsRead(context: NotificationContext) {
  const visibleWhere = notificationScope(context);
  const updated = await db.update(notifications).set({ isRead: true, readAt: new Date() }).where(and(...visibleWhere, eq(notifications.isRead, false))).returning({ id: notifications.id });
  return { updated: updated.length };
}

export async function createInAppNotification(input: {
  agencyId?: string | null;
  userId?: string | null;
  title: string;
  message: string;
  type?: "INFO" | "SUCCESS" | "WARNING" | "ERROR";
  metadata?: Record<string, unknown>;
}) {
  if (input.agencyId) await assertAgencyExists(input.agencyId);
  if (input.userId) await assertUserBelongsToAgency(input.userId, input.agencyId ?? null);
  const [notification] = await db
    .insert(notifications)
    .values({
      agencyId: input.agencyId ?? null,
      userId: input.userId ?? null,
      title: input.title,
      message: input.message,
      type: input.type ?? "INFO",
      metadata: input.metadata ?? {}
    })
    .returning();
  return notification;
}

export async function sendBulkNotification(input: {
  agencyId: string;
  userIds?: string[];
  title: string;
  message: string;
  type?: "INFO" | "SUCCESS" | "WARNING" | "ERROR";
}) {
  await assertAgencyExists(input.agencyId);
  const recipients = input.userIds?.length
    ? await db.select({ id: users.id }).from(users).where(and(eq(users.agencyId, input.agencyId), inArray(users.id, input.userIds), isNull(users.deletedAt)))
    : await db.select({ id: users.id }).from(users).where(and(eq(users.agencyId, input.agencyId), eq(users.isActive, true), isNull(users.deletedAt)));

  if (!recipients.length) return { created: 0 };
  await db.insert(notifications).values(
    recipients.map((recipient) => ({
      agencyId: input.agencyId,
      userId: recipient.id,
      title: input.title,
      message: input.message,
      type: input.type ?? "INFO"
    }))
  );
  return { created: recipients.length };
}

export async function sendPlatformNotification(input: { title: string; message: string; type?: "INFO" | "SUCCESS" | "WARNING" | "ERROR" }) {
  const superAdmins = await db.select({ id: users.id }).from(users).where(and(eq(users.userRole, "SUPER_ADMIN"), eq(users.isActive, true), isNull(users.deletedAt)));
  if (!superAdmins.length) return { created: 0 };
  await db.insert(notifications).values(
    superAdmins.map((admin) => ({
      agencyId: null,
      userId: admin.id,
      title: input.title,
      message: input.message,
      type: input.type ?? "INFO"
    }))
  );
  return { created: superAdmins.length };
}

export async function createNotificationDigest() {
  const today = new Date();
  const rows = await db
    .select({ agencyId: users.agencyId, userId: users.id })
    .from(users)
    .where(and(eq(users.isActive, true), isNull(users.deletedAt), or(eq(users.userRole, "AGENCY_ADMIN"), eq(users.userRole, "STAFF"))));
  if (!rows.length) return { created: 0 };
  await db.insert(notifications).values(
    rows
      .filter((row) => row.agencyId)
      .map((row) => ({
        agencyId: row.agencyId!,
        userId: row.userId,
        title: "Daily activity digest",
        message: `Your TravelCRM digest for ${today.toLocaleDateString("en-IN")} is ready.`,
        type: "INFO" as const,
        metadata: { digestDate: today.toISOString() }
      }))
  );
  return { created: rows.filter((row) => row.agencyId).length };
}

export async function cleanOldNotifications(days = 90) {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - days);
  const deleted = await db.delete(notifications).where(and(eq(notifications.isRead, true), lte(notifications.createdAt, cutoff))).returning({ id: notifications.id });
  return { deleted: deleted.length };
}

async function assertAgencyExists(agencyId: string) {
  const [agency] = await db.select({ id: agencies.id }).from(agencies).where(eq(agencies.id, agencyId)).limit(1);
  if (!agency) throw new Error("Agency not found.");
}

async function assertUserBelongsToAgency(userId: string, agencyId: string | null) {
  const [user] = await db.select({ id: users.id, agencyId: users.agencyId }).from(users).where(eq(users.id, userId)).limit(1);
  if (!user || user.agencyId !== agencyId) throw new Error("Notification recipient is outside the agency.");
}

function notificationScope(context: NotificationScope) {
  return [eq(notifications.agencyId, context.agencyId), or(isNull(notifications.userId), eq(notifications.userId, context.userId))!];
}
