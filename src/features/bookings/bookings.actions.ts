"use server";

import { revalidatePath } from "next/cache";
import { requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";
import { uploadFile } from "@/lib/storage";
import { getUserPermissionKeys } from "@/features/permissions/permissions.service";
import { addBookingPaymentSchema, assignBookingSchema, bookingFiltersSchema, cancelBookingSchema, createBookingSchema, deleteBookingPaymentSchema, deleteBookingSchema, exportBookingsSchema, updateBookingBillingSchema, updateBookingPaymentSchema, updateBookingSchema, updateBookingStatusSchema } from "./bookings.schema";
import { addBookingPayment, assignBooking, cancelBooking, createBooking, createFullQuotationFromBooking, deleteBookingPayment, exportBookings, softDeleteBooking, updateBooking, updateBookingBilling, updateBookingPayment, updateBookingStatus } from "./bookings.service";
import type { BookingActionResult, BookingContext } from "./bookings.types";

async function context(permission: string): Promise<BookingContext> {
  const tenant = await requireTenant();
  await requirePermission(permission);
  return { agencyId: tenant.agencyId, userId: tenant.userId, userRole: tenant.userRole, permissions: await getUserPermissionKeys(tenant.userId) };
}
function values(formData: FormData, keys: string[]) { return Object.fromEntries(keys.map((key) => [key, formData.get(key) || undefined])); }
function selectedFile(formData: FormData, name: string) { const value = formData.get(name); return value instanceof File && value.size > 0 ? value : null; }
function safeError<T = unknown>(error: unknown): BookingActionResult<T> {
  if (error && typeof error === "object" && "flatten" in error && typeof error.flatten === "function") return { success: false, error: "Validation failed.", fieldErrors: error.flatten().fieldErrors };
  return { success: false, error: error instanceof Error ? error.message : "Something went wrong." };
}
function revalidate(id?: string) {
  revalidatePath("/agency/bookings");
  revalidatePath("/agency/bookings/calendar");
  revalidatePath("/agency/bookings/status-board");
  revalidatePath("/agency/dashboard");
  if (id) {
    revalidatePath(`/agency/bookings/${id}`);
    revalidatePath(`/agency/bookings/${id}/edit`);
    revalidatePath("/agency/quotations");
  }
}
const bookingKeys = ["customerId", "packageId", "finalItineraryId", "travelDate", "returnDate", "passengers", "adults", "children", "pickupLocation", "dropLocation", "selectedVehicleCategoryId", "assignedDriverId", "assignedVehicleId", "assignedStaffId", "bookingAmount", "advanceAmount", "pendingAmount", "paymentStatus", "bookingStatus", "tripStatus", "notes"];

function parseBillingExtras(formData: FormData) {
  const labels = formData.getAll("extraChargeLabel");
  const amounts = formData.getAll("extraChargeAmount");
  const rows = Math.max(labels.length, amounts.length);
  return Array.from({ length: rows }, (_, index) => ({
    label: String(labels[index] ?? "").trim(),
    amount: amounts[index] ?? "0"
  })).filter((row) => row.label && String(row.amount).trim() !== "");
}

async function parseBillingDetails(formData: FormData, agencyId: string) {
  const signature = selectedFile(formData, "signatureImage") ? await uploadFile(selectedFile(formData, "signatureImage")!, { folder: `agencies/${agencyId}/bookings/billing/signature`, fileType: "OTHER" }) : null;
  return {
    billingNo: formData.get("billingNo"),
    billingDate: formData.get("billingDate"),
    packageName: formData.get("packageName"),
    packageDetails: formData.get("packageDetails"),
    vehicleType: formData.get("vehicleType"),
    vehicleName: formData.get("vehicleName"),
    vehicleNumber: formData.get("vehicleNumber"),
    driverName: formData.get("driverName"),
    travellers: formData.get("travellers"),
    totalKm: formData.get("totalKm"),
    ratePerKm: formData.get("ratePerKm"),
    fastagCharges: formData.get("fastagCharges"),
    stateTaxes: formData.get("stateTaxes"),
    hotelCharges: formData.get("hotelCharges"),
    otherCharges: formData.get("otherCharges"),
    extraCharges: parseBillingExtras(formData),
    totalCharges: formData.get("totalCharges"),
    bankName: formData.get("bankName"),
    bankAccountNumber: formData.get("bankAccountNumber"),
    bankIfscCode: formData.get("bankIfscCode"),
    bankBranchLocation: formData.get("bankBranchLocation"),
    signatureImageUrl: signature?.fileUrl ?? formData.get("existingSignatureImageUrl"),
    termsAndConditions: formData.get("termsAndConditions")
  };
}

export async function createBookingAction(formData: FormData): Promise<BookingActionResult<{ id: string }>> {
  try { const ctx = await context("booking.create"); const parsed = createBookingSchema.parse(values(formData, bookingKeys)); const booking = await createBooking(ctx, parsed); revalidate(booking.id); return { success: true, message: "Booking created.", data: { id: booking.id } }; } catch (error) { return safeError(error); }
}
export async function updateBookingAction(formData: FormData): Promise<BookingActionResult<{ id: string }>> {
  try { const ctx = await context("booking.update"); const parsed = updateBookingSchema.parse({ id: formData.get("id"), ...values(formData, bookingKeys) }); await updateBooking(ctx, parsed.id, parsed); revalidate(parsed.id); return { success: true, message: "Booking updated.", data: { id: parsed.id } }; } catch (error) { return safeError(error); }
}
export async function assignBookingAction(formData: FormData): Promise<BookingActionResult<{ id: string }>> {
  try {
    const ctx = await context("booking.update");
    const parsed = assignBookingSchema.parse({
      id: formData.get("id"),
      assignedDriverId: formData.get("assignedDriverId") || undefined,
      assignedVehicleId: formData.get("assignedVehicleId") || undefined,
      assignedStaffId: formData.get("assignedStaffId") || undefined
    });
    await assignBooking(ctx, parsed.id, parsed);
    revalidate(parsed.id);
    return { success: true, message: "Booking assignment updated.", data: { id: parsed.id } };
  } catch (error) {
    return safeError(error);
  }
}
export async function deleteBookingAction(formData: FormData): Promise<BookingActionResult> {
  try { const ctx = await context("booking.delete"); const parsed = deleteBookingSchema.parse({ id: formData.get("id") }); await softDeleteBooking(ctx, parsed.id); revalidate(parsed.id); return { success: true, message: "Booking archived." }; } catch (error) { return safeError(error); }
}
export async function updateBookingStatusAction(formData: FormData): Promise<BookingActionResult> {
  try { const ctx = await context("booking.status"); const parsed = updateBookingStatusSchema.parse({ id: formData.get("id"), bookingStatus: formData.get("bookingStatus"), tripStatus: formData.get("tripStatus") || undefined }); await updateBookingStatus(ctx, parsed.id, parsed.bookingStatus, parsed.tripStatus); revalidate(parsed.id); return { success: true, message: "Booking status updated." }; } catch (error) { return safeError(error); }
}
export async function cancelBookingAction(formData: FormData): Promise<BookingActionResult> {
  try { const ctx = await context("booking.cancel"); const parsed = cancelBookingSchema.parse({ id: formData.get("id"), cancellationReason: formData.get("cancellationReason") }); await cancelBooking(ctx, parsed.id, parsed.cancellationReason); revalidate(parsed.id); return { success: true, message: "Booking cancelled." }; } catch (error) { return safeError(error); }
}
export async function addBookingPaymentAction(formData: FormData): Promise<BookingActionResult> {
  try { const ctx = await context("payment.create"); const parsed = addBookingPaymentSchema.parse(values(formData, ["bookingId", "amount", "mode", "status", "transactionId", "paymentDate", "notes"])); await addBookingPayment(ctx, parsed.bookingId, parsed); revalidate(parsed.bookingId); return { success: true, message: "Payment added." }; } catch (error) { return safeError(error); }
}
export async function updateBookingPaymentAction(formData: FormData): Promise<BookingActionResult> {
  try { const ctx = await context("payment.update"); const parsed = updateBookingPaymentSchema.parse(values(formData, ["paymentId", "bookingId", "amount", "mode", "status", "transactionId", "paymentDate", "notes"])); await updateBookingPayment(ctx, parsed.paymentId, parsed); revalidate(parsed.bookingId); return { success: true, message: "Payment updated." }; } catch (error) { return safeError(error); }
}
export async function deleteBookingPaymentAction(formData: FormData): Promise<BookingActionResult> {
  try { const ctx = await context("payment.update"); const parsed = deleteBookingPaymentSchema.parse({ paymentId: formData.get("paymentId"), bookingId: formData.get("bookingId") }); await deleteBookingPayment(ctx, parsed.paymentId); revalidate(parsed.bookingId); return { success: true, message: "Payment deleted." }; } catch (error) { return safeError(error); }
}
export async function exportBookingsAction(formData: FormData): Promise<BookingActionResult<{ csv: string }>> {
  try { const ctx = await context("booking.view"); const parsed = exportBookingsSchema.parse(values(formData, ["search", "bookingStatus", "paymentStatus", "tripStatus", "packageId", "assignedStaffId", "travelFrom", "travelTo", "createdFrom", "createdTo", "page", "pageSize", "sortBy", "sortDir"])); const csv = await exportBookings(ctx, parsed); return { success: true, message: "Bookings exported.", data: { csv } }; } catch (error) { return safeError(error); }
}

export async function updateBookingBillingAction(formData: FormData): Promise<BookingActionResult> {
  try {
    const ctx = await context("booking.update");
    const parsed = updateBookingBillingSchema.parse({
      bookingId: formData.get("bookingId"),
      ...await parseBillingDetails(formData, ctx.agencyId)
    });
    await updateBookingBilling(ctx, parsed.bookingId, parsed);
    revalidate(parsed.bookingId);
    return { success: true, message: "Billing details updated." };
  } catch (error) {
    return safeError(error);
  }
}

export async function createBookingQuotationAction(formData: FormData): Promise<BookingActionResult<{ id: string }>> {
  try {
    const ctx = await context("quotation.create");
    const parsed = deleteBookingSchema.parse({ id: formData.get("bookingId") });
    const quotation = await createFullQuotationFromBooking(ctx, parsed.id);
    revalidate(parsed.id);
    revalidatePath(`/agency/quotations/${quotation.id}`);
    return { success: true, message: "Full quotation created.", data: { id: quotation.id } };
  } catch (error) {
    return safeError(error);
  }
}
