import type { customers, users } from "@/db/schema";
import type { CUSTOMER_STATUSES, CUSTOMER_TYPES, LEAD_SOURCES } from "./customers.constants";

export type UserRole = typeof users.$inferSelect.userRole;
export type Customer = typeof customers.$inferSelect;
export type CustomerStatus = (typeof CUSTOMER_STATUSES)[number];
export type CustomerType = (typeof CUSTOMER_TYPES)[number];
export type LeadSource = (typeof LEAD_SOURCES)[number];

export type CustomerContext = {
  agencyId: string;
  userId: string;
  userRole: UserRole;
  permissions: string[];
};

export type CustomerFilters = {
  search?: string;
  status?: CustomerStatus;
  customerType?: CustomerType;
  leadSource?: LeadSource;
  city?: string;
  state?: string;
  country?: string;
  from?: Date;
  to?: Date;
  page?: number;
  pageSize?: number;
  sortBy?: "name" | "createdAt" | "city" | "status";
  sortDir?: "asc" | "desc";
};

export type CustomerActionResult<T = unknown> =
  | { success: true; data?: T; message?: string }
  | { success: false; error: string; fieldErrors?: Record<string, string[]> };
