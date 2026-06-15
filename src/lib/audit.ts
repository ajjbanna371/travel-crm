import { headers } from "next/headers";
import { db } from "@/db";
import { activityLogs, auditLogs } from "@/db/schema";

type JsonValue = string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue };

export const AUDIT_SEVERITIES = ["LOW", "MEDIUM", "HIGH", "CRITICAL"] as const;
export type AuditSeverity = (typeof AUDIT_SEVERITIES)[number];

export const AUDIT_MODULES = [
  "AUTH",
  "SUPER_ADMIN",
  "AGENCY",
  "BILLING",
  "CUSTOMER",
  "LEAD",
  "STAFF",
  "ROLE",
  "PERMISSION",
  "DRIVER",
  "VEHICLE",
  "PACKAGE",
  "ITINERARY",
  "BOOKING",
  "ASSIGNMENT",
  "PAYMENT",
  "EXPENSE",
  "CUSTOMIZATION",
  "WHATSAPP",
  "REPORT",
  "FASTAG",
  "GPS",
  "NOTIFICATION",
  "FILE",
  "JOB",
  "SYSTEM"
] as const;
export type AuditModule = (typeof AUDIT_MODULES)[number];

export const AUDIT_SENSITIVE_FIELDS = [
  "password",
  "passwordHash",
  "token",
  "accessToken",
  "apiKey",
  "secret",
  "clientSecret",
  "webhookSecret",
  "authorization",
  "cookie",
  "session",
  "otp"
] as const;

export type AuditInput = {
  agencyId?: string | null;
  userId?: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  oldValues?: Record<string, unknown> | null;
  newValues?: Record<string, unknown> | null;
  severity?: AuditSeverity;
  module?: AuditModule | string;
  description?: string | null;
  metadata?: Record<string, unknown> | null;
  requestId?: string | null;
  sessionId?: string | null;
  ipAddress?: string | null;
  userAgent?: string | null;
};

export type ActivityInput = {
  agencyId?: string | null;
  userId?: string | null;
  module: AuditModule | string;
  action: string;
  title: string;
  description?: string | null;
  entityType?: string | null;
  entityId?: string | null;
  metadata?: Record<string, unknown> | null;
};

export type SecurityAuditInput = Omit<AuditInput, "severity"> & {
  severity?: AuditSeverity;
};

export type AuditDiffEntry = {
  key: string;
  oldValue: unknown;
  newValue: unknown;
  changeType: "added" | "removed" | "changed";
};

export const CUSTOMER_AUDIT_EVENTS = {
  CREATED: "CUSTOMER_CREATED",
  UPDATED: "CUSTOMER_UPDATED",
  DELETED: "CUSTOMER_DELETED",
  DOCUMENT_UPLOADED: "CUSTOMER_DOCUMENT_UPLOADED",
  DOCUMENT_DELETED: "CUSTOMER_DOCUMENT_DELETED",
  STATUS_CHANGED: "CUSTOMER_STATUS_CHANGED",
  EXPORTED: "CUSTOMER_EXPORTED"
} as const;

export const LEAD_AUDIT_EVENTS = {
  CREATED: "LEAD_CREATED",
  UPDATED: "LEAD_UPDATED",
  DELETED: "LEAD_DELETED",
  STATUS_CHANGED: "LEAD_STATUS_CHANGED",
  ASSIGNED: "LEAD_ASSIGNED",
  FOLLOWUP_CREATED: "LEAD_FOLLOWUP_CREATED",
  FOLLOWUP_COMPLETED: "LEAD_FOLLOWUP_COMPLETED",
  NOTE_CREATED: "LEAD_NOTE_CREATED",
  CONVERTED_TO_CUSTOMER: "LEAD_CONVERTED_TO_CUSTOMER",
  CONVERTED_TO_BOOKING: "LEAD_CONVERTED_TO_BOOKING",
  WHATSAPP_SENT: "LEAD_WHATSAPP_SENT",
  EXPORTED: "LEAD_EXPORTED"
} as const;

export const STAFF_AUDIT_EVENTS = {
  CREATED: "STAFF_CREATED",
  UPDATED: "STAFF_UPDATED",
  DELETED: "STAFF_DELETED",
  ROLE_ASSIGNED: "STAFF_ROLE_ASSIGNED",
  DIRECT_PERMISSION_UPDATED: "STAFF_DIRECT_PERMISSION_UPDATED"
} as const;

export const DRIVER_AUDIT_EVENTS = {
  CREATED: "DRIVER_CREATED",
  UPDATED: "DRIVER_UPDATED",
  DELETED: "DRIVER_DELETED",
  LOGIN_CREATED: "DRIVER_LOGIN_CREATED",
  DOCUMENT_UPLOADED: "DRIVER_DOCUMENT_UPLOADED",
  DOCUMENT_DELETED: "DRIVER_DOCUMENT_DELETED",
  STATUS_CHANGED: "DRIVER_STATUS_CHANGED"
} as const;

export const VEHICLE_AUDIT_EVENTS = {
  CATEGORY_CREATED: "VEHICLE_CATEGORY_CREATED",
  CATEGORY_UPDATED: "VEHICLE_CATEGORY_UPDATED",
  CATEGORY_DELETED: "VEHICLE_CATEGORY_DELETED",
  CREATED: "VEHICLE_CREATED",
  UPDATED: "VEHICLE_UPDATED",
  DELETED: "VEHICLE_DELETED",
  DRIVER_ASSIGNED: "VEHICLE_DRIVER_ASSIGNED",
  DRIVER_REMOVED: "VEHICLE_DRIVER_REMOVED",
  DOCUMENT_UPLOADED: "VEHICLE_DOCUMENT_UPLOADED",
  DOCUMENT_DELETED: "VEHICLE_DOCUMENT_DELETED",
  MAINTENANCE_CREATED: "VEHICLE_MAINTENANCE_CREATED",
  STATUS_CHANGED: "VEHICLE_STATUS_CHANGED"
} as const;

export const PACKAGE_AUDIT_EVENTS = {
  CREATED: "PACKAGE_CREATED",
  UPDATED: "PACKAGE_UPDATED",
  DELETED: "PACKAGE_DELETED",
  PUBLISHED: "PACKAGE_PUBLISHED",
  UNPUBLISHED: "PACKAGE_UNPUBLISHED",
  ARCHIVED: "PACKAGE_ARCHIVED",
  BANNER_UPLOADED: "PACKAGE_BANNER_UPLOADED",
  GALLERY_IMAGE_UPLOADED: "PACKAGE_GALLERY_IMAGE_UPLOADED",
  GALLERY_IMAGE_DELETED: "PACKAGE_GALLERY_IMAGE_DELETED",
  GALLERY_REORDERED: "PACKAGE_GALLERY_REORDERED",
  EXPORTED: "PACKAGE_EXPORTED"
} as const;

export const ITINERARY_AUDIT_EVENTS = {
  DAY_CREATED: "ITINERARY_DAY_CREATED",
  DAY_UPDATED: "ITINERARY_DAY_UPDATED",
  DAY_DELETED: "ITINERARY_DAY_DELETED",
  DAY_DUPLICATED: "ITINERARY_DAY_DUPLICATED",
  DAYS_REORDERED: "ITINERARY_DAYS_REORDERED",
  ACTIVITY_CREATED: "ITINERARY_ACTIVITY_CREATED",
  ACTIVITY_UPDATED: "ITINERARY_ACTIVITY_UPDATED",
  ACTIVITY_DELETED: "ITINERARY_ACTIVITY_DELETED",
  STAY_UPDATED: "ITINERARY_STAY_UPDATED",
  FOOD_UPDATED: "ITINERARY_FOOD_UPDATED",
  TRANSPORT_UPDATED: "ITINERARY_TRANSPORT_UPDATED",
  NOTES_UPDATED: "ITINERARY_NOTES_UPDATED",
  TEMPLATE_CREATED: "ITINERARY_TEMPLATE_CREATED",
  TEMPLATE_APPLIED: "ITINERARY_TEMPLATE_APPLIED",
  TEMPLATE_DELETED: "ITINERARY_TEMPLATE_DELETED"
} as const;

export const PUBLIC_SITE_AUDIT_EVENTS = {
  BOOKING_INQUIRY_CREATED: "PUBLIC_BOOKING_INQUIRY_CREATED",
  CUSTOM_PACKAGE_REQUEST_CREATED: "PUBLIC_CUSTOM_PACKAGE_REQUEST_CREATED",
  CONTACT_INQUIRY_CREATED: "PUBLIC_CONTACT_INQUIRY_CREATED"
} as const;

export const BOOKING_AUDIT_EVENTS = {
  CREATED: "BOOKING_CREATED",
  UPDATED: "BOOKING_UPDATED",
  DELETED: "BOOKING_DELETED",
  STATUS_CHANGED: "BOOKING_STATUS_CHANGED",
  CANCELLED: "BOOKING_CANCELLED",
  PAYMENT_ADDED: "BOOKING_PAYMENT_ADDED",
  PAYMENT_UPDATED: "BOOKING_PAYMENT_UPDATED",
  PAYMENT_DELETED: "BOOKING_PAYMENT_DELETED",
  EXPORTED: "BOOKING_EXPORTED",
  TRIP_STATUS_CHANGED: "BOOKING_TRIP_STATUS_CHANGED"
} as const;

export const CUSTOMIZATION_AUDIT_EVENTS = {
  SUBMITTED: "CUSTOMIZATION_SUBMITTED",
  APPROVED: "CUSTOMIZATION_APPROVED",
  REJECTED: "CUSTOMIZATION_REJECTED",
  MODIFIED: "CUSTOMIZATION_MODIFIED",
  PRICE_UPDATED: "CUSTOMIZATION_PRICE_UPDATED",
  WHATSAPP_SENT: "CUSTOMIZATION_WHATSAPP_SENT",
  EXPORTED: "CUSTOMIZATION_EXPORTED"
} as const;

export const JOB_AUDIT_EVENTS = {
  QUEUED: "JOB_QUEUED",
  STARTED: "JOB_STARTED",
  COMPLETED: "JOB_COMPLETED",
  FAILED: "JOB_FAILED",
  RETRIED: "JOB_RETRIED",
  CRON_TRIGGERED: "CRON_TRIGGERED",
  WORKER_STARTED: "WORKER_STARTED",
  QUEUE_DISABLED_FALLBACK_USED: "QUEUE_DISABLED_FALLBACK_USED"
} as const;

export const FILE_AUDIT_EVENTS = {
  FILE_UPLOADED: "FILE_UPLOADED",
  FILE_DELETED: "FILE_DELETED",
  FILE_REPLACED: "FILE_REPLACED",
  FILE_SIGNED_URL_GENERATED: "FILE_SIGNED_URL_GENERATED",
  FILE_ACCESS_DENIED: "FILE_ACCESS_DENIED",
  STORAGE_LIMIT_REACHED: "STORAGE_LIMIT_REACHED"
} as const;

export const AUDIT_ACTIONS = {
  AUDIT_LOGS_EXPORTED: "AUDIT_LOGS_EXPORTED",
  AUDIT_CLEANUP_RUN: "AUDIT_CLEANUP_RUN",
  LOGIN_SUCCESS: "LOGIN_SUCCESS",
  LOGIN_FAILURE: "LOGIN_FAILURE",
  LOGOUT: "LOGOUT",
  UNAUTHORIZED_ACCESS: "UNAUTHORIZED_ACCESS",
  PERMISSION_DENIED: "PERMISSION_DENIED",
  CROSS_TENANT_ACCESS_ATTEMPT: "CROSS_TENANT_ACCESS_ATTEMPT",
  EXPORT_ACTION: "EXPORT_ACTION",
  CRON_INVALID_SECRET: "CRON_INVALID_SECRET"
} as const;

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value) && !(value instanceof Date) && !(value instanceof Map) && !(value instanceof Set);
}

export function sanitizeAuditValues(values: unknown): JsonValue | Record<string, unknown> | null {
  return sanitizeRecursive(values, new WeakSet(), 0) as JsonValue | Record<string, unknown> | null;
}

function sanitizeRecursive(value: unknown, seen: WeakSet<object>, depth: number): unknown {
  if (value === undefined) return null;
  if (value === null) return null;
  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") return value;
  if (typeof value === "bigint") return value.toString();
  if (value instanceof Date) return value.toISOString();
  if (value instanceof RegExp) return value.toString();
  if (value instanceof URL) return value.toString();
  if (typeof value === "function") return "[Function]";
  if (depth > 8) return "[Truncated]";
  if (Array.isArray(value)) return value.map((entry) => sanitizeRecursive(entry, seen, depth + 1));
  if (value instanceof Set) return Array.from(value).map((entry) => sanitizeRecursive(entry, seen, depth + 1));
  if (value instanceof Map) {
    const output: Record<string, unknown> = {};
    for (const [key, entry] of value.entries()) output[String(key)] = sanitizeRecursive(entry, seen, depth + 1);
    return output;
  }
  if (!isPlainObject(value)) return String(value);
  if (seen.has(value)) return "[Circular]";
  seen.add(value);

  const output: Record<string, unknown> = {};
  for (const [key, entry] of Object.entries(value)) output[key] = sanitizeRecursive(entry, seen, depth + 1);
  return output;
}

export function maskSensitiveFields(values: unknown): unknown {
  return maskRecursive(values, []);
}

function maskRecursive(value: unknown, path: string[]): unknown {
  if (Array.isArray(value)) return value.map((entry, index) => maskRecursive(entry, [...path, String(index)]));
  if (!isPlainObject(value)) return value;

  const output: Record<string, unknown> = {};
  for (const [key, entry] of Object.entries(value)) {
    const lowerKey = key.toLowerCase();
    const shouldMask = AUDIT_SENSITIVE_FIELDS.some((field) => lowerKey.includes(field.toLowerCase()));
    output[key] = shouldMask ? "[REDACTED]" : maskRecursive(entry, [...path, key]);
  }
  return output;
}

export function diffValues(oldValues?: Record<string, unknown> | null, newValues?: Record<string, unknown> | null) {
  const sanitizedOld = normalizeForDiff(maskSensitiveFields(sanitizeAuditValues(oldValues)));
  const sanitizedNew = normalizeForDiff(maskSensitiveFields(sanitizeAuditValues(newValues)));
  const entries = new Map<string, AuditDiffEntry>();

  walkDiff(sanitizedOld, sanitizedNew, [], entries);
  return Array.from(entries.values()).filter((entry) => entry.changeType !== "changed" || !deepEqual(entry.oldValue, entry.newValue));
}

function walkDiff(oldValue: unknown, newValue: unknown, path: string[], entries: Map<string, AuditDiffEntry>) {
  if (deepEqual(oldValue, newValue)) return;

  const oldIsObject = isTraversable(oldValue);
  const newIsObject = isTraversable(newValue);

  if (oldIsObject && newIsObject) {
    const oldEntries = oldValue instanceof Map ? Object.fromEntries(oldValue.entries()) : Array.isArray(oldValue) ? oldValue.reduce<Record<string, unknown>>((acc, entry, index) => ({ ...acc, [String(index)]: entry }), {}) : (oldValue as Record<string, unknown>);
    const newEntries = newValue instanceof Map ? Object.fromEntries(newValue.entries()) : Array.isArray(newValue) ? newValue.reduce<Record<string, unknown>>((acc, entry, index) => ({ ...acc, [String(index)]: entry }), {}) : (newValue as Record<string, unknown>);
    const keys = new Set([...Object.keys(oldEntries), ...Object.keys(newEntries)]);
    for (const key of keys) walkDiff(oldEntries[key], newEntries[key], [...path, key], entries);
    return;
  }

  const key = path.join(".");
  const changeType = oldValue === undefined ? "added" : newValue === undefined ? "removed" : "changed";
  entries.set(key, { key, oldValue, newValue, changeType });
}

function isTraversable(value: unknown) {
  return Array.isArray(value) || isPlainObject(value) || value instanceof Map;
}

function normalizeForDiff(value: unknown): unknown {
  if (Array.isArray(value)) return value.map((entry) => normalizeForDiff(entry));
  if (!isPlainObject(value)) return value;
  const normalized: Record<string, unknown> = {};
  for (const [key, entry] of Object.entries(value)) normalized[key] = normalizeForDiff(entry);
  return normalized;
}

function deepEqual(left: unknown, right: unknown): boolean {
  if (left === right) return true;
  if (left instanceof Date && right instanceof Date) return left.getTime() === right.getTime();
  if (typeof left !== typeof right) return false;
  if (Array.isArray(left) && Array.isArray(right)) return left.length === right.length && left.every((entry, index) => deepEqual(entry, right[index]));
  if (isPlainObject(left) && isPlainObject(right)) {
    const keys = new Set([...Object.keys(left), ...Object.keys(right)]);
    for (const key of keys) {
      if (!deepEqual((left as Record<string, unknown>)[key], (right as Record<string, unknown>)[key])) return false;
    }
    return true;
  }
  return false;
}

function inferAuditModule(action: string): AuditModule {
  if (action.startsWith("CUSTOMER_")) return "CUSTOMER";
  if (action.startsWith("LEAD_")) return "LEAD";
  if (action.startsWith("STAFF_")) return "STAFF";
  if (action.startsWith("ROLE_") || action.startsWith("PERMISSION_")) return "ROLE";
  if (action.startsWith("DRIVER_")) return "DRIVER";
  if (action.startsWith("VEHICLE_")) return "VEHICLE";
  if (action.startsWith("PACKAGE_")) return "PACKAGE";
  if (action.startsWith("ITINERARY_")) return "ITINERARY";
  if (action.startsWith("BOOKING_")) return "BOOKING";
  if (action.startsWith("PAYMENT_")) return "PAYMENT";
  if (action.startsWith("EXPENSE_")) return "EXPENSE";
  if (action.startsWith("CUSTOMIZATION_")) return "CUSTOMIZATION";
  if (action.startsWith("WHATSAPP_")) return "WHATSAPP";
  if (action.startsWith("REPORT_") || action === AUDIT_ACTIONS.EXPORT_ACTION || action === AUDIT_ACTIONS.AUDIT_LOGS_EXPORTED) return "REPORT";
  if (action.startsWith("FASTAG_")) return "FASTAG";
  if (action.startsWith("GPS_")) return "GPS";
  if (action.startsWith("FILE_")) return "FILE";
  if (action.startsWith("JOB_") || action.startsWith("CRON_")) return "JOB";
  if (action.startsWith("AUTH_") || action.startsWith("LOGIN_") || action.startsWith("LOGOUT") || action.startsWith("UNAUTHORIZED_")) return "AUTH";
  if (action.startsWith("NOTIFICATION_")) return "NOTIFICATION";
  if (action.startsWith("BILLING_") || action.startsWith("SUBSCRIPTION_")) return "BILLING";
  return "SYSTEM";
}

function inferAuditSeverity(action: string): AuditSeverity {
  const normalized = action.toUpperCase();
  if (
    normalized.includes("FAILED_LOGIN") ||
    normalized.includes("PERMISSION_ESCALATION") ||
    normalized.includes("ROLE_PERMISSION") ||
    normalized.includes("API_KEY") ||
    normalized.includes("WEBHOOK_SECRET") ||
    normalized.includes("CRON_INVALID_SECRET") ||
    normalized.includes("CROSS_TENANT") ||
    normalized.includes("EXPORT") ||
    normalized.includes("SUSPENDED") ||
    normalized.includes("DELETED") && (normalized.startsWith("FILE_") || normalized.startsWith("AGENCY_"))
  ) {
    return "CRITICAL";
  }
  if (normalized.includes("FAILED") || normalized.includes("DENIED") || normalized.includes("CANCELLED") || normalized.includes("DELETED") || normalized.includes("EXPORTED")) {
    return "HIGH";
  }
  if (normalized.includes("STATUS_CHANGED") || normalized.includes("PAID") || normalized.includes("PUBLISHED") || normalized.includes("APPROVED") || normalized.includes("ASSIGNED")) {
    return "MEDIUM";
  }
  return "LOW";
}

export async function getRequestAuditMeta() {
  try {
    const requestHeaders = await headers();
    const forwardedFor = requestHeaders.get("x-forwarded-for") || requestHeaders.get("x-real-ip") || requestHeaders.get("cf-connecting-ip") || null;
    return {
      ipAddress: forwardedFor ? forwardedFor.split(",")[0]?.trim() || null : null,
      userAgent: requestHeaders.get("user-agent"),
      requestId: requestHeaders.get("x-request-id") || requestHeaders.get("x-vercel-id") || null,
      sessionId: requestHeaders.get("x-session-id") || null
    };
  } catch {
    return {
      ipAddress: null,
      userAgent: null,
      requestId: null,
      sessionId: null
    };
  }
}

async function insertAuditLogSafely(payload: any) {
  try {
    await db.insert(auditLogs).values(payload);
  } catch (error) {
    if (error instanceof Error && /unknown column|no such column|ER_BAD_FIELD_ERROR/i.test(error.message)) {
      try {
        await db.insert(auditLogs).values({
          agencyId: payload.agencyId ?? null,
          userId: payload.userId ?? null,
          action: payload.action,
          entityType: payload.entityType,
          entityId: payload.entityId ?? null,
          oldValues: payload.oldValues ?? null,
          newValues: payload.newValues ?? null
        });
        return;
      } catch (fallbackError) {
        console.error("[audit] failed to insert legacy audit log", fallbackError);
        return;
      }
    }
    console.error("[audit] failed to insert audit log", error);
  }
}

async function insertActivityLogSafely(payload: any) {
  try {
    await db.insert(activityLogs).values(payload);
  } catch (error) {
    console.error("[audit] failed to insert activity log", error);
  }
}

export async function createAuditLog(input: AuditInput) {
  const sanitizedOldValues = input.oldValues ? (maskSensitiveFields(sanitizeAuditValues(input.oldValues)) as Record<string, unknown>) : null;
  const sanitizedNewValues = input.newValues ? (maskSensitiveFields(sanitizeAuditValues(input.newValues)) as Record<string, unknown>) : null;
  const meta = await getRequestAuditMeta();
  const auditModule = (input.module ?? inferAuditModule(input.action)) as AuditModule;
  await insertAuditLogSafely({
    agencyId: input.agencyId ?? null,
    userId: input.userId ?? null,
    action: input.action,
    entityType: input.entityType,
    entityId: input.entityId ?? null,
    severity: input.severity ?? inferAuditSeverity(input.action),
    module: auditModule,
    description: input.description ?? null,
    oldValues: sanitizedOldValues,
    newValues: sanitizedNewValues,
    metadata: input.metadata ? (maskSensitiveFields(sanitizeAuditValues(input.metadata)) as Record<string, unknown>) : null,
    requestId: input.requestId ?? meta.requestId,
    sessionId: input.sessionId ?? meta.sessionId,
    ipAddress: input.ipAddress ?? meta.ipAddress,
    userAgent: input.userAgent ?? meta.userAgent
  });
}

export async function createActivityLog(input: ActivityInput) {
  await insertActivityLogSafely({
    agencyId: input.agencyId ?? null,
    userId: input.userId ?? null,
    module: input.module,
    action: input.action,
    title: input.title,
    description: input.description ?? null,
    entityType: input.entityType ?? null,
    entityId: input.entityId ?? null,
    metadata: input.metadata ? (maskSensitiveFields(sanitizeAuditValues(input.metadata)) as Record<string, unknown>) : null
  });
}

export async function createSecurityAuditLog(input: SecurityAuditInput) {
  await createAuditLog({
    ...input,
    severity: input.severity ?? "CRITICAL",
    module: input.module ?? inferAuditModule(input.action)
  });
}

export async function auditAction(options: {
  agencyId?: string | null;
  userId?: string | null;
  module: AuditModule | string;
  action: string;
  entityType: string;
  entityId?: string | null;
  oldValues?: Record<string, unknown> | null;
  newValues?: Record<string, unknown> | null;
  severity?: AuditSeverity;
  description?: string | null;
  metadata?: Record<string, unknown> | null;
  activity?: {
    title: string;
    description?: string | null;
    entityType?: string | null;
    entityId?: string | null;
    metadata?: Record<string, unknown> | null;
  };
  requestId?: string | null;
  sessionId?: string | null;
  ipAddress?: string | null;
  userAgent?: string | null;
}) {
  await createAuditLog(options);
  if (options.activity) {
    await createActivityLog({
      agencyId: options.agencyId ?? null,
      userId: options.userId ?? null,
      module: options.module,
      action: options.action,
      title: options.activity.title,
      description: options.activity.description ?? options.description ?? null,
      entityType: options.activity.entityType ?? options.entityType,
      entityId: options.activity.entityId ?? options.entityId ?? null,
      metadata: options.activity.metadata ?? options.metadata ?? null
    });
  }
}

export function extractAuditEntityDescription(entityType: string, entityId?: string | null) {
  return entityId ? `${entityType} ${entityId}` : entityType;
}
