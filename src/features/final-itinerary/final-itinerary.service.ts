import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { bookings, fileAssets, itineraries } from "@/db/schema";
import { JOB_NAMES, QUEUE_NAMES } from "@/features/jobs/jobs.constants";
import { addJob } from "@/lib/queue";

export async function queueFinalItineraryPdf(payload: { agencyId: string; bookingId: string; regenerate?: boolean }) {
  return addJob(QUEUE_NAMES.pdf, payload.regenerate ? JOB_NAMES.REGENERATE_FINAL_ITINERARY_PDF : JOB_NAMES.GENERATE_FINAL_ITINERARY_PDF, payload);
}

export async function generateFinalItineraryPdfJob(payload: Record<string, unknown>) {
  const agencyId = String(payload.agencyId ?? "");
  const bookingId = String(payload.bookingId ?? "");
  const [booking] = await db.select({
    id: bookings.id,
    agencyId: bookings.agencyId,
    bookingNumber: bookings.bookingNumber,
    customerId: bookings.customerId
  }).from(bookings).where(and(eq(bookings.id, bookingId), eq(bookings.agencyId, agencyId))).limit(1);
  if (!booking) throw new Error("Booking not found for agency.");

  const pdfUrl = `/generated/itineraries/${bookingId}.pdf`;
  const [existing] = await db.select().from(itineraries).where(and(eq(itineraries.bookingId, bookingId), eq(itineraries.agencyId, agencyId))).limit(1);
  if (existing) {
    await db.update(itineraries).set({ pdfUrl, generatedAt: new Date(), updatedAt: new Date() }).where(eq(itineraries.id, existing.id));
    await db.insert(fileAssets).values({
      agencyId,
      uploadedById: null,
      type: "ITINERARY_PDF",
      fileName: `${booking.bookingNumber}.pdf`,
      fileUrl: pdfUrl,
      storageKey: `itineraries/${bookingId}.pdf`,
      bucket: process.env.STORAGE_BUCKET || "travel-crm",
      visibility: "PRIVATE",
      mimeType: "application/pdf",
      size: 0,
      metadata: { bookingId, itineraryId: existing.id }
    });
    return { itineraryId: existing.id, pdfUrl };
  }
  const [itinerary] = await db
    .insert(itineraries)
    .values({
      agencyId,
      bookingId,
      title: `Final itinerary ${booking.bookingNumber}`,
      customerSnapshot: { customerId: booking.customerId },
      bookingSnapshot: { bookingId: booking.id, bookingNumber: booking.bookingNumber },
      pdfUrl,
      generatedAt: new Date()
    })
    .returning();
  await db.insert(fileAssets).values({
    agencyId,
    uploadedById: null,
    type: "ITINERARY_PDF",
    fileName: `${booking.bookingNumber}.pdf`,
    fileUrl: pdfUrl,
    storageKey: `itineraries/${bookingId}.pdf`,
    bucket: process.env.STORAGE_BUCKET || "travel-crm",
    visibility: "PRIVATE",
    mimeType: "application/pdf",
    size: 0,
    metadata: { bookingId, itineraryId: itinerary.id }
  });
  return { itineraryId: itinerary.id, pdfUrl };
}
