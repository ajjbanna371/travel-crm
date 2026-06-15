import { z } from "zod";
import { LEAD_SOURCES, LEAD_STATUSES } from "./leads.constants";

const optionalText = (max: number) => z.string().trim().max(max).optional().or(z.literal(""));
const optionalEmail = z.preprocess((value) => (typeof value === "string" && value.trim() === "" ? undefined : value), z.string().trim().email().toLowerCase().optional());
const optionalUuid = z.string().uuid().optional().or(z.literal(""));
const optionalDate = z.preprocess((value) => (typeof value === "string" && value.trim() === "" ? undefined : value), z.coerce.date().optional().nullable());

export const createLeadSchema = z.object({
  name: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(7).max(20),
  whatsapp: optionalText(20),
  email: optionalEmail,
  destination: z.string().trim().min(2).max(150),
  pickupLocation: optionalText(255),
  dropLocation: optionalText(255),
  travelDate: optionalDate,
  tripEndDate: optionalDate,
  vehicleType: optionalText(120),
  persons: z.coerce.number().int().positive().default(1),
  adults: z.coerce.number().int().min(1).default(1),
  children: z.coerce.number().int().min(0).default(0),
  budget: z.union([z.coerce.number().min(0), z.string().regex(/^\d+(\.\d{1,2})?$/)]).optional(),
  source: z.enum(LEAD_SOURCES).default("OTHER"),
  websitePage: optionalText(255),
  websiteFormName: optionalText(120),
  requestedBenefits: optionalText(3000),
  assignedStaffId: optionalUuid,
  status: z.enum(LEAD_STATUSES).default("NEW"),
  followUpDate: optionalDate,
  notes: optionalText(2000)
});
export const updateLeadSchema = createLeadSchema.partial().extend({ id: z.string().uuid() });
export const leadFiltersSchema = z.object({
  search: optionalText(120),
  status: z.enum(LEAD_STATUSES).optional().or(z.literal("")),
  source: z.enum(LEAD_SOURCES).optional().or(z.literal("")),
  assignedTo: optionalUuid,
  destination: optionalText(150),
  websiteOnly: z.coerce.boolean().optional(),
  travelFrom: z.coerce.date().optional(),
  travelTo: z.coerce.date().optional(),
  followUpFrom: z.coerce.date().optional(),
  followUpTo: z.coerce.date().optional(),
  overdue: z.coerce.boolean().optional(),
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().positive().max(100).default(20),
  sortBy: z.enum(["createdAt", "name", "travelDate", "followUpDate", "status"]).default("createdAt"),
  sortDir: z.enum(["asc", "desc"]).default("desc")
});
export const assignLeadSchema = z.object({ leadId: z.string().uuid(), staffId: optionalUuid });
export const updateLeadStatusSchema = z.object({ leadId: z.string().uuid(), status: z.enum(LEAD_STATUSES) });
export const convertLeadToCustomerSchema = z.object({ leadId: z.string().uuid() });
export const convertLeadToBookingSchema = z.object({ leadId: z.string().uuid(), packageId: optionalUuid });
export const createLeadFollowUpSchema = z.object({ leadId: z.string().uuid(), assignedToId: optionalUuid, title: z.string().trim().min(2).max(120), notes: optionalText(1000), followUpAt: z.coerce.date() });
export const completeLeadFollowUpSchema = z.object({ followUpId: z.string().uuid(), leadId: z.string().uuid() });
export const createLeadNoteSchema = z.object({ leadId: z.string().uuid(), note: z.string().trim().min(2).max(2000) });
export const deleteLeadSchema = z.object({ id: z.string().uuid() });
export const exportLeadsSchema = leadFiltersSchema;
export const sendLeadPackageGmailSchema = z.object({ leadId: z.string().uuid(), packageId: optionalUuid });
export const sendLeadPackageWhatsappSchema = sendLeadPackageGmailSchema;

export type CreateLeadInput = z.infer<typeof createLeadSchema>;
export type UpdateLeadInput = z.infer<typeof updateLeadSchema>;
export type LeadFiltersInput = z.infer<typeof leadFiltersSchema>;
