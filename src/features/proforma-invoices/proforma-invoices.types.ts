import type { proformaInvoices, users } from "@/db/schema";

export type ProformaInvoice = typeof proformaInvoices.$inferSelect;
export type ProformaItem = { serialNo: number; description: string; amount: number };
export type ProformaFormat = "txt" | "doc" | "pdf";
export type ProformaInvoiceDetails = {
  billingNo?: string;
  billingDate?: string;
  tripStartDate?: string;
  tripEndDate?: string;
  agencyGstNumber?: string;
  agencyLogoUrl?: string;
  agencyName?: string;
  agencyCity?: string;
  agencyState?: string;
  agencyPincode?: string;
  agencyPhone?: string;
  agencyWhatsapp?: string;
  agencyAddress?: string;
  agencyWebsite?: string;
  agencyEmail?: string;
  customerContactNo?: string;
  customerEmail?: string;
  noOfGuests?: string;
  assignedVehicleNo?: string;
  partyGstNo?: string;
  driverName?: string;
  bankName?: string;
  bankAccountNumber?: string;
  bankIfscCode?: string;
  bankBranchLocation?: string;
  qrImageUrl?: string;
  signatureImageUrl?: string;
  taxableAmount?: number;
  sgstRate?: number;
  cgstRate?: number;
  termsAndConditions?: string;
};
export type ProformaContext = {
  agencyId: string;
  userId: string;
  userRole: typeof users.$inferSelect.userRole;
  permissions: string[];
};

export type ProformaActionResult<T = unknown> =
  | { success: true; data?: T; message?: string }
  | { success: false; error: string; fieldErrors?: Record<string, string[]> };
