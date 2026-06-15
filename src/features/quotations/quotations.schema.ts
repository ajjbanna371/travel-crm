import { z } from "zod";
import { QUOTATION_STATUSES } from "./quotations.constants";

const optionalText = (max: number) => z.string().trim().max(max).optional().or(z.literal(""));
const optionalUuid = z.string().uuid().optional().or(z.literal(""));
const money = z.coerce.number().min(0).default(0);

export const quotationLineItemSchema = z.object({
  type: z.enum(["PACKAGE", "HOTEL", "TRANSPORT", "ACTIVITY", "OTHER"]),
  description: z.string().trim().min(1).max(255),
  amount: money
});

export const quotationSchema = z.object({
  leadId: z.string().uuid(),
  selectedPackageId: optionalUuid,
  packageEstimate: money,
  hotelEstimate: money,
  transportEstimate: money,
  activityEstimate: money,
  taxRate: z.coerce.number().min(0).max(100).default(0),
  discount: money,
  markup: money,
  expiresAt: z.preprocess((value) => (typeof value === "string" && value.trim() === "" ? undefined : value), z.coerce.date().optional()),
  notes: optionalText(4000),
  lineItems: z.array(quotationLineItemSchema).default([])
});

export const createQuotationSchema = quotationSchema;
export const updateQuotationSchema = quotationSchema.extend({ id: z.string().uuid(), status: z.enum(QUOTATION_STATUSES).optional() });
export const quotationIdSchema = z.object({ id: z.string().uuid() });
export const sendQuotationSchema = z.object({ id: z.string().uuid(), channel: z.enum(["email", "whatsapp"]).default("email"), message: optionalText(1000) });
export const updateQuotationStatusSchema = z.object({ id: z.string().uuid(), status: z.enum(["ACCEPTED", "REJECTED", "EXPIRED"]) });

export type CreateQuotationInput = z.infer<typeof createQuotationSchema>;
export type UpdateQuotationInput = z.infer<typeof updateQuotationSchema>;
