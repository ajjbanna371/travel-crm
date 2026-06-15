import { z } from "zod";
import { BOOKING_STATUSES, PAYMENT_MODES, PAYMENT_STATUSES, TRIP_STATUSES } from "./bookings.constants";

const emptyToUndefined = (value: unknown) => value === "" || value === null ? undefined : value;
const optionalString = (max: number) => z.preprocess(emptyToUndefined, z.string().trim().max(max).optional());
const moneyField = z.preprocess(emptyToUndefined, z.coerce.number().min(0).default(0));
const optionalMoneyField = z.preprocess(emptyToUndefined, z.coerce.number().min(0).optional());
const optionalUuid = z.preprocess(emptyToUndefined, z.string().uuid().optional());
const bookingBillingChargeSchema = z.object({
  label: z.string().trim().min(1, "Charge label is required.").max(120),
  amount: z.coerce.number().min(0)
});

const bookingBaseSchema = z.object({
  customerId: z.string().uuid(),
  packageId: optionalUuid,
  travelDate: z.string().min(1),
  returnDate: optionalString(40),
  passengers: z.coerce.number().int().positive(),
  adults: z.coerce.number().int().min(0).default(1),
  children: z.coerce.number().int().min(0).default(0),
  pickupLocation: optionalString(180),
  dropLocation: optionalString(180),
  selectedVehicleCategoryId: optionalUuid,
  assignedDriverId: optionalUuid,
  assignedVehicleId: optionalUuid,
  assignedStaffId: optionalUuid,
  finalItineraryId: optionalUuid,
  bookingAmount: moneyField,
  advanceAmount: moneyField,
  pendingAmount: moneyField,
  paymentStatus: z.enum(PAYMENT_STATUSES).default("PENDING"),
  bookingStatus: z.enum(BOOKING_STATUSES).default("INQUIRY_RECEIVED"),
  tripStatus: z.enum(TRIP_STATUSES).default("NOT_STARTED"),
  notes: optionalString(3000)
});

export const bookingBillingSchema = z.object({
  billingNo: optionalString(120),
  billingDate: optionalString(40),
  packageName: optionalString(255),
  packageDetails: optionalString(4000),
  vehicleType: optionalString(120),
  vehicleName: optionalString(120),
  vehicleNumber: optionalString(120),
  driverName: optionalString(120),
  travellers: z.preprocess(emptyToUndefined, z.coerce.number().int().min(0).optional()),
  totalKm: z.preprocess(emptyToUndefined, z.coerce.number().min(0).optional()),
  ratePerKm: optionalMoneyField,
  fastagCharges: optionalMoneyField,
  stateTaxes: optionalMoneyField,
  hotelCharges: optionalMoneyField,
  otherCharges: optionalMoneyField,
  extraCharges: z.array(bookingBillingChargeSchema).default([]),
  totalCharges: optionalMoneyField,
  bankName: optionalString(255),
  bankAccountNumber: optionalString(120),
  bankIfscCode: optionalString(80),
  bankBranchLocation: optionalString(255),
  signatureImageUrl: optionalString(500),
  termsAndConditions: optionalString(3000)
});

export const createBookingSchema = bookingBaseSchema.superRefine((data, ctx) => {
  if (data.returnDate && new Date(data.returnDate) < new Date(data.travelDate)) ctx.addIssue({ code: "custom", path: ["returnDate"], message: "Return date must be after travel date." });
});

export const updateBookingSchema = bookingBaseSchema.partial().extend({ id: z.string().uuid() });
export const assignBookingSchema = z.object({
  id: z.string().uuid(),
  assignedDriverId: optionalUuid,
  assignedVehicleId: optionalUuid,
  assignedStaffId: optionalUuid
});
export const updateBookingBillingSchema = bookingBillingSchema.extend({ bookingId: z.string().uuid() });
export const bookingFiltersSchema = z.object({
  search: optionalString(120),
  bookingStatus: z.preprocess(emptyToUndefined, z.enum(BOOKING_STATUSES).optional()),
  paymentStatus: z.preprocess(emptyToUndefined, z.enum(PAYMENT_STATUSES).optional()),
  tripStatus: z.preprocess(emptyToUndefined, z.enum(TRIP_STATUSES).optional()),
  packageId: optionalUuid,
  assignedStaffId: optionalUuid,
  travelFrom: optionalString(40),
  travelTo: optionalString(40),
  createdFrom: optionalString(40),
  createdTo: optionalString(40),
  page: z.preprocess(emptyToUndefined, z.coerce.number().int().min(1).default(1)),
  pageSize: z.preprocess(emptyToUndefined, z.coerce.number().int().min(1).max(100).default(10)),
  sortBy: z.preprocess(emptyToUndefined, z.enum(["createdAt", "travelDate", "bookingAmount", "bookingStatus"]).optional()),
  sortDir: z.preprocess(emptyToUndefined, z.enum(["asc", "desc"]).optional())
});
export const updateBookingStatusSchema = z.object({ id: z.string().uuid(), bookingStatus: z.enum(BOOKING_STATUSES), tripStatus: z.enum(TRIP_STATUSES).optional() });
export const cancelBookingSchema = z.object({ id: z.string().uuid(), cancellationReason: z.string().trim().min(2).max(1000) });
export const addBookingPaymentSchema = z.object({ bookingId: z.string().uuid(), amount: z.coerce.number().min(0), mode: z.enum(PAYMENT_MODES), status: z.enum(PAYMENT_STATUSES).default("PAID"), transactionId: optionalString(120), paymentDate: z.preprocess(emptyToUndefined, z.string().optional()), notes: optionalString(1000) });
export const updateBookingPaymentSchema = addBookingPaymentSchema.partial().extend({ paymentId: z.string().uuid(), bookingId: z.string().uuid() });
export const deleteBookingSchema = z.object({ id: z.string().uuid() });
export const deleteBookingPaymentSchema = z.object({ paymentId: z.string().uuid(), bookingId: z.string().uuid() });
export const exportBookingsSchema = bookingFiltersSchema;

export type CreateBookingInput = z.infer<typeof createBookingSchema>;
export type UpdateBookingInput = z.infer<typeof updateBookingSchema>;
export type AssignBookingInput = z.infer<typeof assignBookingSchema>;
export type UpdateBookingBillingInput = z.infer<typeof updateBookingBillingSchema>;
export type BookingFiltersInput = z.infer<typeof bookingFiltersSchema>;
export type AddBookingPaymentInput = z.infer<typeof addBookingPaymentSchema>;
export type UpdateBookingPaymentInput = z.infer<typeof updateBookingPaymentSchema>;
