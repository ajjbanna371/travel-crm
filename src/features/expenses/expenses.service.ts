import { and, desc, eq, isNull, sql } from "drizzle-orm";
import { db } from "@/db";
import { bookings, driverExpenses, drivers, notifications, users } from "@/db/schema";
import type { BookingContext } from "@/features/bookings/bookings.types";

export async function listAgencyExpenses(context: BookingContext) {
  const rows = await db.select({
    id: driverExpenses.id,
    driverId: driverExpenses.driverId,
    driverName: drivers.name,
    driverMobile: drivers.mobile,
    bookingId: driverExpenses.bookingId,
    bookingNumber: bookings.bookingNumber,
    expenseType: driverExpenses.expenseType,
    amount: driverExpenses.amount,
    dateTime: driverExpenses.dateTime,
    location: driverExpenses.location,
    description: driverExpenses.description,
    proofImageUrl: driverExpenses.proofImageUrl,
    paymentMode: driverExpenses.paymentMode,
    status: driverExpenses.status,
    approvedByName: users.name,
    approvedAt: driverExpenses.approvedAt,
    rejectionReason: driverExpenses.rejectionReason
  }).from(driverExpenses)
    .innerJoin(drivers, and(eq(driverExpenses.driverId, drivers.id), eq(drivers.agencyId, context.agencyId), isNull(drivers.deletedAt)))
    .leftJoin(bookings, and(eq(driverExpenses.bookingId, bookings.id), eq(bookings.agencyId, context.agencyId), isNull(bookings.deletedAt)))
    .leftJoin(users, and(eq(driverExpenses.approvedById, users.id), eq(users.agencyId, context.agencyId)))
    .where(eq(driverExpenses.agencyId, context.agencyId))
    .orderBy(desc(driverExpenses.dateTime), desc(driverExpenses.createdAt))
    .limit(25);

  const [stats] = await db.select({
    total: sql<string>`coalesce(sum(${driverExpenses.amount}), 0)`,
    pending: sql<string>`coalesce(sum(case when ${driverExpenses.status} = 'PENDING' then ${driverExpenses.amount} else 0 end), 0)`,
    approved: sql<string>`coalesce(sum(case when ${driverExpenses.status} = 'APPROVED' then ${driverExpenses.amount} else 0 end), 0)`,
    rejected: sql<string>`coalesce(sum(case when ${driverExpenses.status} = 'REJECTED' then ${driverExpenses.amount} else 0 end), 0)`,
    pendingCount: sql<number>`sum(case when ${driverExpenses.status} = 'PENDING' then 1 else 0 end)`,
    count: sql<number>`count(*)`
  }).from(driverExpenses).where(eq(driverExpenses.agencyId, context.agencyId));

  return {
    rows,
    stats: {
      total: Number(stats?.total ?? 0),
      pending: Number(stats?.pending ?? 0),
      approved: Number(stats?.approved ?? 0),
      rejected: Number(stats?.rejected ?? 0),
      pendingCount: Number(stats?.pendingCount ?? 0),
      count: Number(stats?.count ?? 0)
    }
  };
}

export async function approveExpense(context: BookingContext, expenseId: string) {
  const old = await getExpense(context, expenseId);
  const [expense] = await db.update(driverExpenses).set({ status: "APPROVED", approvedById: context.userId, approvedAt: new Date(), rejectionReason: null, updatedAt: new Date() }).where(and(eq(driverExpenses.id, expenseId), eq(driverExpenses.agencyId, context.agencyId))).returning();
  await notifyDriver(context.agencyId, old.driverId, "Expense approved", `${old.expenseType.replaceAll("_", " ")} expense of ${money(Number(old.amount))} was approved.`, expenseId, "SUCCESS");
  return expense;
}

export async function rejectExpense(context: BookingContext, expenseId: string, reason?: string | null) {
  const old = await getExpense(context, expenseId);
  const [expense] = await db.update(driverExpenses).set({ status: "REJECTED", approvedById: context.userId, approvedAt: new Date(), rejectionReason: clean(reason), updatedAt: new Date() }).where(and(eq(driverExpenses.id, expenseId), eq(driverExpenses.agencyId, context.agencyId))).returning();
  await notifyDriver(context.agencyId, old.driverId, "Expense rejected", `${old.expenseType.replaceAll("_", " ")} expense of ${money(Number(old.amount))} was rejected.`, expenseId, "WARNING");
  return expense;
}

async function getExpense(context: BookingContext, expenseId: string) {
  const [expense] = await db.select().from(driverExpenses).where(and(eq(driverExpenses.id, expenseId), eq(driverExpenses.agencyId, context.agencyId))).limit(1);
  if (!expense) throw new Error("Expense not found.");
  return expense;
}

async function notifyDriver(agencyId: string, driverId: string, title: string, message: string, expenseId: string, type: "SUCCESS" | "WARNING") {
  const [driver] = await db.select({ userId: drivers.userId }).from(drivers).where(and(eq(drivers.id, driverId), eq(drivers.agencyId, agencyId), isNull(drivers.deletedAt))).limit(1);
  if (!driver?.userId) return;
  await db.insert(notifications).values({ agencyId, userId: driver.userId, title, message, type, metadata: { expenseId } });
}

function clean(value?: string | null) {
  return value && value.trim() ? value.trim() : null;
}

function money(value: number) {
  return `₹${value.toLocaleString("en-IN")}`;
}
