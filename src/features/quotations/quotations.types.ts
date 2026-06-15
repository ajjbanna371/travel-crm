import type { quotations, users } from "@/db/schema";
import type { QUOTATION_STATUSES } from "./quotations.constants";

export type Quotation = typeof quotations.$inferSelect;
export type QuotationStatus = (typeof QUOTATION_STATUSES)[number];
export type QuotationContext = { agencyId: string; userId: string; userRole: typeof users.$inferSelect.userRole; permissions: string[] };
export type QuotationActionResult<T = unknown> = { success: true; message?: string; data?: T } | { success: false; error: string; fieldErrors?: Record<string, string[]> };
export type QuotationLineItem = { type: "PACKAGE" | "HOTEL" | "TRANSPORT" | "ACTIVITY" | "OTHER"; description: string; amount: number };
export type QuotationSnapshot = Record<string, unknown>;
