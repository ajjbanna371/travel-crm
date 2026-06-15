import { z } from "zod";
import { CUSTOMER_COMMUNICATIONS, CUSTOMER_PARTNER_TYPES, CUSTOMER_STATUSES, CUSTOMER_TYPES, LEAD_SOURCES } from "./customers.constants";

const optionalText = (max: number) => z.string().trim().max(max).optional().or(z.literal(""));
const optionalEmail = z.preprocess((value) => (typeof value === "string" && value.trim() === "" ? undefined : value), z.string().trim().email().toLowerCase().optional());

export const createCustomerSchema = z.object({
  name: z.string().trim().min(2).max(120),
  mobile: z.string().trim().min(7).max(20),
  whatsapp: optionalText(20),
  email: optionalEmail,
  address: optionalText(500),
  city: optionalText(100),
  state: optionalText(100),
  country: optionalText(100),
  idProofUrl: optionalText(500),
  businessName: optionalText(255),
  partnerType: z.enum(CUSTOMER_PARTNER_TYPES).default("OTHER"),
  preferredCommunication: z.enum(CUSTOMER_COMMUNICATIONS).default("WHATSAPP"),
  preferredVehicleType: optionalText(255),
  customerType: z.enum(CUSTOMER_TYPES).default("INDIVIDUAL"),
  leadSource: z.enum(LEAD_SOURCES).default("OTHER"),
  status: z.enum(CUSTOMER_STATUSES).default("NEW"),
  notes: optionalText(2000)
});

export const updateCustomerSchema = createCustomerSchema.partial().extend({ id: z.string().uuid() });
export const customerFiltersSchema = z.object({
  search: optionalText(120),
  status: z.enum(CUSTOMER_STATUSES).optional().or(z.literal("")),
  customerType: z.enum(CUSTOMER_TYPES).optional().or(z.literal("")),
  leadSource: z.enum(LEAD_SOURCES).optional().or(z.literal("")),
  city: optionalText(100),
  state: optionalText(100),
  country: optionalText(100),
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional(),
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().positive().max(100).default(20),
  sortBy: z.enum(["name", "createdAt", "city", "status"]).default("createdAt"),
  sortDir: z.enum(["asc", "desc"]).default("desc")
});

export const uploadCustomerDocumentSchema = z.object({
  customerId: z.string().uuid(),
  title: z.string().trim().min(2).max(120)
});

export const deleteCustomerDocumentSchema = z.object({ documentId: z.string().uuid(), customerId: z.string().uuid() });
export const deleteCustomerSchema = z.object({ id: z.string().uuid() });

export type CreateCustomerInput = z.infer<typeof createCustomerSchema>;
export type UpdateCustomerInput = z.infer<typeof updateCustomerSchema>;
export type CustomerFiltersInput = z.infer<typeof customerFiltersSchema>;
export type UploadCustomerDocumentInput = z.infer<typeof uploadCustomerDocumentSchema>;
