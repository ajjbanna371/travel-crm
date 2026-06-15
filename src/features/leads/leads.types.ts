import type { leads, users } from "@/db/schema";
import type { LEAD_SOURCES, LEAD_STATUSES } from "./leads.constants";

export type UserRole = typeof users.$inferSelect.userRole;
export type Lead = typeof leads.$inferSelect;
export type LeadStatus = (typeof LEAD_STATUSES)[number];
export type LeadSource = (typeof LEAD_SOURCES)[number];
export type LeadContext = { agencyId: string; userId: string; userRole: UserRole; permissions: string[] };
export type LeadActionResult<T = unknown> = { success: true; data?: T; message?: string } | { success: false; error: string; fieldErrors?: Record<string, string[]> };
export type LeadFilters = {
  search?: string;
  status?: LeadStatus;
  source?: LeadSource;
  websiteOnly?: boolean;
  assignedTo?: string;
  destination?: string;
  travelFrom?: Date;
  travelTo?: Date;
  followUpFrom?: Date;
  followUpTo?: Date;
  overdue?: boolean;
  page?: number;
  pageSize?: number;
  sortBy?: "createdAt" | "name" | "travelDate" | "followUpDate" | "status";
  sortDir?: "asc" | "desc";
};
