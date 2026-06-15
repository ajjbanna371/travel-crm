import type { bookings, customItineraries, customers, packages, payments, users } from "@/db/schema";

export type Booking = typeof bookings.$inferSelect;
export type Payment = typeof payments.$inferSelect;
export type BookingStatus = Booking["bookingStatus"];
export type PaymentStatus = Booking["paymentStatus"];
export type TripStatus = Booking["tripStatus"];
export type BookingBillingCharge = {
  label: string;
  amount: number;
};
export type BookingBillingDetails = {
  billingNo?: string;
  billingDate?: string;
  packageName?: string;
  packageDetails?: string;
  vehicleType?: string;
  vehicleName?: string;
  vehicleNumber?: string;
  driverName?: string;
  travellers?: number;
  totalKm?: number;
  ratePerKm?: number;
  fastagCharges?: number;
  stateTaxes?: number;
  hotelCharges?: number;
  otherCharges?: number;
  extraCharges?: BookingBillingCharge[];
  totalCharges?: number;
  bankName?: string;
  bankAccountNumber?: string;
  bankIfscCode?: string;
  bankBranchLocation?: string;
  signatureImageUrl?: string;
  termsAndConditions?: string;
};

export type BookingContext = {
  agencyId: string;
  userId: string;
  userRole: typeof users.$inferSelect.userRole;
  permissions: string[];
};

export type BookingActionResult<T = unknown> = {
  success: boolean;
  message?: string;
  error?: string;
  data?: T;
  fieldErrors?: Record<string, string[] | undefined>;
};

export type BookingFilters = {
  search?: string;
  bookingStatus?: BookingStatus;
  paymentStatus?: PaymentStatus;
  tripStatus?: TripStatus;
  packageId?: string;
  assignedStaffId?: string;
  travelFrom?: string;
  travelTo?: string;
  createdFrom?: string;
  createdTo?: string;
  page?: number;
  pageSize?: number;
  sortBy?: "createdAt" | "travelDate" | "bookingAmount" | "bookingStatus";
  sortDir?: "asc" | "desc";
};

export type BookingListRow = {
  id: string;
  bookingNumber: string;
  customerName: string;
  customerMobile: string;
  packageTitle: string | null;
  travelDate: Date;
  returnDate: Date | null;
  passengers: number;
  bookingAmount: string;
  advanceAmount: string;
  pendingAmount: string;
  paymentStatus: PaymentStatus;
  bookingStatus: BookingStatus;
  tripStatus: TripStatus;
  assignedDriverId: string | null;
  assignedVehicleId: string | null;
  assignedStaffId: string | null;
  assignedStaffName: string | null;
  createdAt: Date;
};

export type BookingDetail = Booking & {
  billingDetails: BookingBillingDetails | null;
  customer: typeof customers.$inferSelect;
  package: typeof packages.$inferSelect | null;
  customItinerary: typeof customItineraries.$inferSelect | null;
  assignedStaffName: string | null;
  assignedDriverName: string | null;
  assignedDriverMobile: string | null;
  assignedVehicleName: string | null;
  assignedVehicleNumber: string | null;
  payments: Payment[];
  paidAmount: number;
};
