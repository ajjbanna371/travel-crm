import { z } from "zod";
import { AUDIT_EXPORT_FORMATS, AUDIT_MODULES, AUDIT_SEVERITIES } from "./audit.constants";

const optionalUuid = z.string().uuid().optional();
const optionalDate = z.preprocess((value) => {
  if (value === "" || value === null || value === undefined) return undefined;
  if (value instanceof Date) return value;
  const parsed = new Date(String(value));
  return Number.isNaN(parsed.getTime()) ? undefined : parsed;
}, z.date().optional());

export const auditLogFiltersSchema = z.object({
  search: z.string().trim().max(200).optional(),
  agencyId: optionalUuid,
  userId: optionalUuid,
  module: z.enum(AUDIT_MODULES).optional(),
  entityType: z.string().trim().max(100).optional(),
  action: z.string().trim().max(120).optional(),
  severity: z.enum(AUDIT_SEVERITIES).optional(),
  from: optionalDate,
  to: optionalDate,
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(25),
  sortBy: z.enum(["createdAt", "action", "severity"]).default("createdAt"),
  sortDir: z.enum(["asc", "desc"]).default("desc")
});

export const activityFiltersSchema = z.object({
  search: z.string().trim().max(200).optional(),
  module: z.enum(AUDIT_MODULES).optional(),
  userId: optionalUuid,
  entityType: z.string().trim().max(100).optional(),
  from: optionalDate,
  to: optionalDate,
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(25)
});

export const auditExportSchema = z.object({
  agencyId: optionalUuid,
  format: z.enum(AUDIT_EXPORT_FORMATS).default("csv"),
  module: z.enum(AUDIT_MODULES).optional(),
  severity: z.enum(AUDIT_SEVERITIES).optional(),
  userId: optionalUuid,
  entityType: z.string().trim().max(100).optional(),
  action: z.string().trim().max(120).optional(),
  from: optionalDate,
  to: optionalDate,
  search: z.string().trim().max(200).optional()
});

export const auditCleanupSchema = z.object({
  retentionDays: z.coerce.number().int().min(30).max(3650).default(365)
});

export const auditDetailSchema = z.object({
  id: z.string().uuid()
});

export const securityEventFiltersSchema = auditLogFiltersSchema
  .omit({ action: true, entityType: true })
  .extend({
    action: z.string().trim().max(120).optional()
  });
