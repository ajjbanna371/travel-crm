import { and, desc, eq, isNull, sql } from "drizzle-orm";
import { db } from "@/db";
import { bookings, customers, packages, payments } from "@/db/schema";
import type { BookingContext } from "@/features/bookings/bookings.types";

export async function listAgencyPayments(context: BookingContext) {
  const rows = await db.select({
    id: payments.id,
    bookingId: payments.bookingId,
    bookingNumber: bookings.bookingNumber,
    customerName: customers.name,
    customerMobile: customers.mobile,
    packageTitle: packages.title,
    amount: payments.amount,
    mode: payments.mode,
    status: payments.status,
    transactionId: payments.transactionId,
    paymentDate: payments.paymentDate,
    notes: payments.notes,
  }).from(payments)
    .innerJoin(bookings, and(eq(payments.bookingId, bookings.id), eq(bookings.agencyId, context.agencyId), isNull(bookings.deletedAt)))
    .innerJoin(customers, and(eq(bookings.customerId, customers.id), eq(customers.agencyId, context.agencyId)))
    .leftJoin(packages, and(eq(bookings.packageId, packages.id), eq(packages.agencyId, context.agencyId)))
    .where(eq(payments.agencyId, context.agencyId))
    .orderBy(desc(payments.paymentDate), desc(payments.createdAt))
    .limit(25);

  const [stats] = await db.select({
    paid: sql<string>`coalesce(sum(case when ${payments.status} = 'PAID' then ${payments.amount} else 0 end), 0)`,
    pending: sql<string>`coalesce(sum(case when ${payments.status} = 'PENDING' then ${payments.amount} else 0 end), 0)`,
    partial: sql<string>`coalesce(sum(case when ${payments.status} = 'PARTIAL' then ${payments.amount} else 0 end), 0)`,
    refunded: sql<string>`coalesce(sum(case when ${payments.status} = 'REFUNDED' then ${payments.amount} else 0 end), 0)`,
    failed: sql<string>`coalesce(sum(case when ${payments.status} = 'FAILED' then ${payments.amount} else 0 end), 0)`,
    count: sql<number>`count(*)`
  }).from(payments).where(eq(payments.agencyId, context.agencyId));

  return {
    rows,
    stats: {
      paid: Number(stats?.paid ?? 0),
      pending: Number(stats?.pending ?? 0),
      partial: Number(stats?.partial ?? 0),
      refunded: Number(stats?.refunded ?? 0),
      failed: Number(stats?.failed ?? 0),
      count: Number(stats?.count ?? 0)
    }
  };
}
