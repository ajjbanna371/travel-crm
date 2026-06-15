import { and, eq, gte, isNull, lte, ne, or } from "drizzle-orm";
import { db } from "@/db";
import { bookings, driverDocuments, drivers, jobLogs, leadFollowUps, leads, notifications, vehicleDocuments, vehicles } from "@/db/schema";
import { JOB_NAMES } from "@/features/jobs/jobs.constants";
import type { JobName, JobPayload } from "@/features/jobs/jobs.types";
import { checkSubscriptionExpiryJob, createUsageSnapshotJob, sendExpiryWarningJob } from "@/features/billing/billing.service";
import { fastagLowBalanceCheckJob, syncAllFastagAccountsJob, syncFastagAccountJob } from "@/features/fastag/fastag.queue";
import { generateFinalItineraryPdfJob } from "@/features/final-itinerary/final-itinerary.service";
import { gpsAlertCheckJob, syncAllGpsVehiclesJob, syncGpsVehicleJob } from "@/features/gps/gps.queue";
import { createInAppNotification, createNotificationDigest, cleanOldNotifications, sendBulkNotification, sendPlatformNotification } from "@/features/notifications/notifications.service";
import { exportReportJob } from "@/features/reports/reports.export";
import { sendWhatsAppJob } from "@/features/whatsapp/whatsapp.queue";

export async function processNamedJob(jobName: JobName, payload: JobPayload) {
  switch (jobName) {
    case JOB_NAMES.SEND_WHATSAPP_TEXT:
    case JOB_NAMES.SEND_WHATSAPP_TEMPLATE:
    case JOB_NAMES.SEND_WHATSAPP_DOCUMENT:
    case JOB_NAMES.RETRY_FAILED_WHATSAPP:
      return sendWhatsAppJob(payload);
    case JOB_NAMES.GENERATE_FINAL_ITINERARY_PDF:
    case JOB_NAMES.REGENERATE_FINAL_ITINERARY_PDF:
      return generateFinalItineraryPdfJob(payload);
    case JOB_NAMES.SYNC_FASTAG_ACCOUNT:
      return syncFastagAccountJob(payload);
    case JOB_NAMES.SYNC_ALL_FASTAG_ACCOUNTS:
      return syncAllFastagAccountsJob(payload);
    case JOB_NAMES.FASTAG_LOW_BALANCE_CHECK:
      return fastagLowBalanceCheckJob(payload);
    case JOB_NAMES.SYNC_GPS_VEHICLE:
      return syncGpsVehicleJob(payload);
    case JOB_NAMES.SYNC_ALL_GPS_VEHICLES:
      return syncAllGpsVehiclesJob(payload);
    case JOB_NAMES.GPS_ALERT_CHECK:
      return gpsAlertCheckJob(payload);
    case JOB_NAMES.SEND_IN_APP_NOTIFICATION:
      return createInAppNotification(payload as Parameters<typeof createInAppNotification>[0]);
    case JOB_NAMES.SEND_BULK_NOTIFICATION:
      return sendBulkNotification(payload as Parameters<typeof sendBulkNotification>[0]);
    case JOB_NAMES.SEND_PLATFORM_NOTIFICATION:
      return sendPlatformNotification(payload as Parameters<typeof sendPlatformNotification>[0]);
    case JOB_NAMES.NOTIFICATION_DIGEST:
      return createNotificationDigest();
    case JOB_NAMES.LEAD_FOLLOWUP_REMINDER:
      return leadFollowupReminderJob(payload);
    case JOB_NAMES.BOOKING_PAYMENT_REMINDER:
      return bookingPaymentReminderJob(payload);
    case JOB_NAMES.TRIP_REMINDER:
      return tripReminderJob(payload);
    case JOB_NAMES.DOCUMENT_EXPIRY_REMINDER:
      return documentExpiryReminderJob(payload);
    case JOB_NAMES.CHECK_SUBSCRIPTION_EXPIRY:
      return checkSubscriptionExpiryJob();
    case JOB_NAMES.SEND_EXPIRY_WARNING:
      return sendExpiryWarningJob();
    case JOB_NAMES.CREATE_USAGE_SNAPSHOT:
      return createUsageSnapshotJob();
    case JOB_NAMES.EXPORT_REPORT_CSV:
    case JOB_NAMES.EXPORT_REPORT_XLSX:
      return exportReportJob(payload);
    case JOB_NAMES.CLEAN_OLD_JOB_LOGS:
      return cleanOldJobLogs();
    case JOB_NAMES.CLEAN_OLD_NOTIFICATIONS:
      return cleanOldNotifications();
    case JOB_NAMES.CLEAN_TEMP_FILES:
      return { deleted: 0 };
    default:
      throw new Error(`Unhandled job: ${jobName}`);
  }
}

async function leadFollowupReminderJob(payload: JobPayload) {
  const todayEnd = endOfDay(new Date());
  const agencyId = payload.agencyId ? String(payload.agencyId) : undefined;
  const rows = await db
    .select({
      id: leadFollowUps.id,
      agencyId: leadFollowUps.agencyId,
      assignedToId: leadFollowUps.assignedToId,
      title: leadFollowUps.title,
      leadName: leads.name
    })
    .from(leadFollowUps)
    .innerJoin(leads, eq(leadFollowUps.leadId, leads.id))
    .where(and(eq(leadFollowUps.isCompleted, false), lte(leadFollowUps.followUpAt, todayEnd), agencyId ? eq(leadFollowUps.agencyId, agencyId) : undefined));
  if (rows.length) {
    await db.insert(notifications).values(rows.map((row) => ({ agencyId: row.agencyId, userId: row.assignedToId, title: "Lead follow-up due", message: `${row.title} for ${row.leadName}`, type: "WARNING" as const, metadata: { followUpId: row.id } })));
  }
  return { reminders: rows.length };
}

async function bookingPaymentReminderJob(payload: JobPayload) {
  const agencyId = payload.agencyId ? String(payload.agencyId) : undefined;
  const rows = await db
    .select({ id: bookings.id, agencyId: bookings.agencyId, bookingNumber: bookings.bookingNumber, assignedStaffId: bookings.assignedStaffId })
    .from(bookings)
    .where(and(ne(bookings.paymentStatus, "PAID"), gte(bookings.travelDate, new Date()), isNull(bookings.deletedAt), agencyId ? eq(bookings.agencyId, agencyId) : undefined));
  if (rows.length) {
    await db.insert(notifications).values(rows.map((row) => ({ agencyId: row.agencyId, userId: row.assignedStaffId, title: "Payment reminder", message: `Booking ${row.bookingNumber} has pending payment.`, type: "WARNING" as const, metadata: { bookingId: row.id } })));
  }
  return { reminders: rows.length };
}

async function tripReminderJob(payload: JobPayload) {
  const start = startOfDay(new Date());
  const tomorrowEnd = endOfDay(new Date(Date.now() + 24 * 60 * 60 * 1000));
  const agencyId = payload.agencyId ? String(payload.agencyId) : undefined;
  const rows = await db
    .select({ id: bookings.id, agencyId: bookings.agencyId, bookingNumber: bookings.bookingNumber, assignedStaffId: bookings.assignedStaffId })
    .from(bookings)
    .where(and(gte(bookings.travelDate, start), lte(bookings.travelDate, tomorrowEnd), isNull(bookings.deletedAt), agencyId ? eq(bookings.agencyId, agencyId) : undefined));
  if (rows.length) {
    await db.insert(notifications).values(rows.map((row) => ({ agencyId: row.agencyId, userId: row.assignedStaffId, title: "Trip reminder", message: `Booking ${row.bookingNumber} starts soon.`, type: "INFO" as const, metadata: { bookingId: row.id } })));
  }
  return { reminders: rows.length };
}

async function documentExpiryReminderJob(payload: JobPayload) {
  const warningDate = new Date();
  warningDate.setDate(warningDate.getDate() + 30);
  const agencyId = payload.agencyId ? String(payload.agencyId) : undefined;
  const driverRows = await db
    .select({ agencyId: drivers.agencyId, driverId: drivers.id, name: drivers.name })
    .from(drivers)
    .where(and(lte(drivers.licenseExpiryDate, warningDate), isNull(drivers.deletedAt), agencyId ? eq(drivers.agencyId, agencyId) : undefined));
  const vehicleRows = await db
    .select({ agencyId: vehicles.agencyId, vehicleId: vehicles.id, number: vehicles.number })
    .from(vehicles)
    .where(and(or(lte(vehicles.insuranceExpiry, warningDate), lte(vehicles.pollutionExpiry, warningDate), lte(vehicles.fitnessExpiry, warningDate), lte(vehicles.permitExpiry, warningDate)), isNull(vehicles.deletedAt), agencyId ? eq(vehicles.agencyId, agencyId) : undefined));
  const extraDocs = await db
    .select({ agencyId: driverDocuments.agencyId, id: driverDocuments.id, title: driverDocuments.title })
    .from(driverDocuments)
    .where(and(lte(driverDocuments.expiryDate, warningDate), agencyId ? eq(driverDocuments.agencyId, agencyId) : undefined));
  const vehicleDocs = await db
    .select({ agencyId: vehicleDocuments.agencyId, id: vehicleDocuments.id, title: vehicleDocuments.title })
    .from(vehicleDocuments)
    .where(and(lte(vehicleDocuments.expiryDate, warningDate), agencyId ? eq(vehicleDocuments.agencyId, agencyId) : undefined));

  const values = [
    ...driverRows.map((row) => ({ agencyId: row.agencyId, title: "Driver document expiry", message: `${row.name}'s license is expiring soon.`, type: "WARNING" as const, metadata: { driverId: row.driverId } })),
    ...vehicleRows.map((row) => ({ agencyId: row.agencyId, title: "Vehicle document expiry", message: `${row.number} has a document expiring soon.`, type: "WARNING" as const, metadata: { vehicleId: row.vehicleId } })),
    ...extraDocs.map((row) => ({ agencyId: row.agencyId, title: "Driver document expiry", message: `${row.title} is expiring soon.`, type: "WARNING" as const, metadata: { documentId: row.id } })),
    ...vehicleDocs.map((row) => ({ agencyId: row.agencyId, title: "Vehicle document expiry", message: `${row.title} is expiring soon.`, type: "WARNING" as const, metadata: { documentId: row.id } }))
  ];
  if (values.length) await db.insert(notifications).values(values);
  return { reminders: values.length };
}

function startOfDay(date: Date) {
  const copy = new Date(date);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

function endOfDay(date: Date) {
  const copy = new Date(date);
  copy.setHours(23, 59, 59, 999);
  return copy;
}

async function cleanOldJobLogs(days = 90) {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - days);
  const deleted = await db.delete(jobLogs).where(and(lte(jobLogs.createdAt, cutoff), or(eq(jobLogs.status, "COMPLETED"), eq(jobLogs.status, "FAILED")))).returning({ id: jobLogs.id });
  return { deleted: deleted.length };
}
