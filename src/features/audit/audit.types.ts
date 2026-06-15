import type { InferSelectModel } from "drizzle-orm";
import type { auditLogs, activityLogs } from "@/db/schema";
import type { AnyTenantContext, SuperAdminTenantContext, TenantContext } from "@/lib/tenant";
import type { AuditModule, AuditSeverity } from "@/lib/audit";

export type AuditContext = AnyTenantContext | TenantContext | SuperAdminTenantContext;

export type AuditLogRow = InferSelectModel<typeof auditLogs>;
export type ActivityLogRow = InferSelectModel<typeof activityLogs>;

export type AuditLogScope = "agency" | "platform";

export type AuditListFilters = {
  search?: string;
  agencyId?: string;
  userId?: string;
  module?: string;
  entityType?: string;
  action?: string;
  severity?: AuditSeverity;
  from?: Date;
  to?: Date;
  page?: number;
  pageSize?: number;
  sortBy?: "createdAt" | "action" | "severity";
  sortDir?: "asc" | "desc";
};

export type ActivityFilters = {
  search?: string;
  module?: AuditModule | string;
  userId?: string;
  entityType?: string;
  from?: Date;
  to?: Date;
  page?: number;
  pageSize?: number;
};

export type AuditSummary = {
  totalEvents: number;
  criticalEvents: number;
  highRiskActions: number;
  exportsThisMonth: number;
  failedSecurityEvents: number;
  topAgencies: Array<{ agencyId: string | null; agencyName: string | null; count: number }>;
  topUsers: Array<{ userId: string | null; userName: string | null; count: number }>;
};

export type AuditExportFormat = "csv" | "xlsx";

export type AuditExportResult = {
  filename: string;
  format: AuditExportFormat;
  rows: Array<Record<string, string | number | null>>;
};
