import { z } from "zod";

const emptyToUndefined = (value: unknown) => (value === "" || value === null ? undefined : value);
const optionalString = (max: number) => z.preprocess(emptyToUndefined, z.string().trim().max(max).optional());
const optionalUuid = z.preprocess(emptyToUndefined, z.string().uuid().optional());

export const proformaItemSchema = z.object({
  serialNo: z.coerce.number().int().positive(),
  description: z.string().trim().min(1, "Description is required.").max(2000),
  amount: z.coerce.number().min(0)
});

export const proformaDetailsSchema = z.object({
  billingNo: optionalString(120),
  billingDate: optionalString(40),
  tripStartDate: optionalString(40),
  tripEndDate: optionalString(40),
  agencyGstNumber: optionalString(120),
  agencyLogoUrl: optionalString(500),
  agencyName: optionalString(255),
  agencyCity: optionalString(120),
  agencyState: optionalString(120),
  agencyPincode: optionalString(40),
  agencyPhone: optionalString(120),
  agencyWhatsapp: optionalString(120),
  agencyAddress: optionalString(500),
  agencyWebsite: optionalString(255),
  agencyEmail: optionalString(255),
  customerContactNo: optionalString(120),
  customerEmail: optionalString(255),
  noOfGuests: optionalString(80),
  assignedVehicleNo: optionalString(120),
  partyGstNo: optionalString(120),
  driverName: optionalString(120),
  bankName: optionalString(255),
  bankAccountNumber: optionalString(120),
  bankIfscCode: optionalString(80),
  bankBranchLocation: optionalString(255),
  qrImageUrl: optionalString(500),
  signatureImageUrl: optionalString(500),
  taxableAmount: z.preprocess(emptyToUndefined, z.coerce.number().min(0).optional()),
  sgstRate: z.preprocess(emptyToUndefined, z.coerce.number().min(0).max(100).optional()),
  cgstRate: z.preprocess(emptyToUndefined, z.coerce.number().min(0).max(100).optional()),
  termsAndConditions: optionalString(3000)
});

export const proformaInvoiceSchema = z.object({
  customerId: optionalUuid,
  leadId: optionalUuid,
  companyName: z.string().trim().min(1, "Company name is required.").max(255),
  tripId: z.string().trim().min(1, "Trip ID is required.").max(120),
  items: z.array(proformaItemSchema).min(1, "Add at least one invoice line."),
  details: proformaDetailsSchema
}).refine((value) => value.customerId || value.leadId, { path: ["customerId"], message: "Select a customer or lead for billing." });

export const updateProformaInvoiceSchema = proformaInvoiceSchema.extend({ id: z.string().uuid() });
export const proformaIdSchema = z.object({ id: z.string().uuid() });
export const proformaDownloadSchema = z.object({ id: z.string().uuid(), format: z.enum(["txt", "doc", "pdf"]) });
export const proformaSendSchema = z.object({ id: z.string().uuid(), channel: z.enum(["whatsapp", "email"]), message: optionalString(1000) });
export const customerQuotationSchema = z.object({
  customerId: z.string().uuid(),
  destination: z.string().trim().min(2).max(150),
  pickupLocation: optionalString(255),
  dropLocation: optionalString(255),
  tripStartDate: optionalString(40),
  tripEndDate: optionalString(40),
  vehicleType: optionalString(120),
  noOfGuests: optionalString(80),
  amount: z.coerce.number().min(0),
  notes: optionalString(2000),
  channel: z.enum(["whatsapp", "email"])
});

export type ProformaInvoiceInput = z.infer<typeof proformaInvoiceSchema>;
export type UpdateProformaInvoiceInput = z.infer<typeof updateProformaInvoiceSchema>;
