import type { moduleKeys } from "@/db/schema";
import type { AGENCY_STATUSES, SUBSCRIPTION_STATUSES } from "./super-admin.constants";

export type AgencyStatus = (typeof AGENCY_STATUSES)[number];
export type SubscriptionStatus = (typeof SUBSCRIPTION_STATUSES)[number];
export type SuperAdminModuleKey = (typeof moduleKeys)[number];

export type ActionResult<T = unknown> =
  | { success: true; data?: T; message?: string }
  | { success: false; error: string; fieldErrors?: Record<string, string[]> };

export type AgencyListFilters = {
  search?: string;
  status?: AgencyStatus;
  planId?: string;
  city?: string;
  state?: string;
};

export type AuditLogFilters = {
  agencyId?: string;
  userId?: string;
  action?: string;
  entityType?: string;
  from?: Date;
  to?: Date;
};

export type DashboardStats = {
  totalAgencies: number;
  activeAgencies: number;
  pendingApprovals: number;
  suspendedAgencies: number;
  expiredPlans: number;
  trialAgencies: number;
  monthlySaasRevenue: number;
  totalPlatformRevenue: number;
};
