import { and, asc, count, desc, eq, gte, like, inArray, lte, or, sql } from "drizzle-orm";
import { db } from "@/db";
import { activityLogs, agencies, auditLogs, users } from "@/db/schema";
import { auditAction, createActivityLog, createAuditLog, createSecurityAuditLog, extractAuditEntityDescription } from "@/lib/audit";
import type { AnyTenantContext, TenantContext } from "@/lib/tenant";
import { buildAuditExportFilename, mapAuditRowsForExport } from "./audit.export";
import { AUDIT_ACTIONS } from "./audit.constants";
import type { ActivityFilters, AuditExportResult, AuditListFilters, AuditLogRow, AuditSummary } from "./audit.types";
import { cleanupOldAuditLogs as cleanupOldAuditLogsImpl } from "./audit.cleanup";

type AuditRow = AuditLogRow & { userName: string | null; agencyName: string | null };
type ActivityRow = typeof activityLogs.$inferSelect & { userName: string | null };

function isMissingAuditColumnError(error: unknown) {
  if (!(error instanceof Error)) return false;
  return /unknown column|no such column|doesn't have a default value|ER_BAD_FIELD_ERROR/i.test(error.message);
}

function baseAuditConditions(filters: AuditListFilters, agencyId?: string) {
  const conditions = [];
  if (agencyId) conditions.push(eq(auditLogs.agencyId, agencyId));
  if (filters.agencyId) conditions.push(eq(auditLogs.agencyId, filters.agencyId));
  if (filters.userId) conditions.push(eq(auditLogs.userId, filters.userId));
  if (filters.module) conditions.push(eq(auditLogs.module, filters.module));
  if (filters.entityType) conditions.push(eq(auditLogs.entityType, filters.entityType));
  if (filters.action) conditions.push(eq(auditLogs.action, filters.action));
  if (filters.severity) conditions.push(eq(auditLogs.severity, filters.severity));
  if (filters.from) conditions.push(gte(auditLogs.createdAt, filters.from));
  if (filters.to) conditions.push(lte(auditLogs.createdAt, filters.to));
  if (filters.search) {
    const term = `%${filters.search}%`;
    conditions.push(or(like(auditLogs.action, term), like(auditLogs.entityType, term), like(auditLogs.description, term), like(auditLogs.module, term)));
  }
  return conditions;
}

function baseLegacyAuditConditions(filters: AuditListFilters, agencyId?: string) {
  const conditions = [];
  if (agencyId) conditions.push(eq(auditLogs.agencyId, agencyId));
  if (filters.agencyId) conditions.push(eq(auditLogs.agencyId, filters.agencyId));
  if (filters.userId) conditions.push(eq(auditLogs.userId, filters.userId));
  if (filters.entityType) conditions.push(eq(auditLogs.entityType, filters.entityType));
  if (filters.action) conditions.push(eq(auditLogs.action, filters.action));
  if (filters.from) conditions.push(gte(auditLogs.createdAt, filters.from));
  if (filters.to) conditions.push(lte(auditLogs.createdAt, filters.to));
  if (filters.search) {
    const term = `%${filters.search}%`;
    conditions.push(or(like(auditLogs.action, term), like(auditLogs.entityType, term)));
  }
  return conditions;
}

function baseActivityConditions(filters: ActivityFilters, agencyId?: string) {
  const conditions = [];
  if (agencyId) conditions.push(eq(activityLogs.agencyId, agencyId));
  if (filters.userId) conditions.push(eq(activityLogs.userId, filters.userId));
  if (filters.module) conditions.push(eq(activityLogs.module, filters.module));
  if (filters.entityType) conditions.push(eq(activityLogs.entityType, filters.entityType));
  if (filters.from) conditions.push(gte(activityLogs.createdAt, filters.from));
  if (filters.to) conditions.push(lte(activityLogs.createdAt, filters.to));
  if (filters.search) {
    const term = `%${filters.search}%`;
    conditions.push(or(like(activityLogs.action, term), like(activityLogs.title, term), like(activityLogs.description, term), like(activityLogs.module, term)));
  }
  return conditions;
}

async function fetchLegacyAuditRows(filters: AuditListFilters, agencyId?: string) {
  const conditions = baseLegacyAuditConditions(filters, agencyId);
  const sortColumn = filters.sortBy === "action" ? auditLogs.action : auditLogs.createdAt;
  const direction = filters.sortDir === "asc" ? asc : desc;

  const rows = await db
    .select({
      id: auditLogs.id,
      agencyId: auditLogs.agencyId,
      userId: auditLogs.userId,
      action: auditLogs.action,
      entityType: auditLogs.entityType,
      entityId: auditLogs.entityId,
      severity: sql<AuditRow["severity"]>`'LOW'`,
      module: sql<string>`'SYSTEM'`,
      description: sql<string | null>`null`,
      oldValues: auditLogs.oldValues,
      newValues: auditLogs.newValues,
      metadata: sql<Record<string, unknown> | null>`null`,
      requestId: sql<string | null>`null`,
      sessionId: sql<string | null>`null`,
      ipAddress: sql<string | null>`null`,
      userAgent: sql<string | null>`null`,
      createdAt: auditLogs.createdAt,
      userName: users.name,
      agencyName: agencies.name
    })
    .from(auditLogs)
    .leftJoin(users, eq(auditLogs.userId, users.id))
    .leftJoin(agencies, eq(auditLogs.agencyId, agencies.id))
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(direction(sortColumn))
    .limit(filters.pageSize ?? 25)
    .offset(((filters.page ?? 1) - 1) * (filters.pageSize ?? 25));

  const [{ total }] = await db
    .select({ total: count() })
    .from(auditLogs)
    .where(conditions.length ? and(...conditions) : undefined);

  return { rows: rows as AuditRow[], total: Number(total ?? 0) };
}

async function fetchAuditRows(conditions: ReturnType<typeof baseAuditConditions>, filters: AuditListFilters, legacyAgencyId?: string) {
  const sortColumn = filters.sortBy === "action" ? auditLogs.action : filters.sortBy === "severity" ? auditLogs.severity : auditLogs.createdAt;
  const direction = filters.sortDir === "asc" ? asc : desc;

  try {
    const rows = await db
      .select({
        id: auditLogs.id,
        agencyId: auditLogs.agencyId,
        userId: auditLogs.userId,
        action: auditLogs.action,
        entityType: auditLogs.entityType,
        entityId: auditLogs.entityId,
        severity: auditLogs.severity,
        module: auditLogs.module,
        description: auditLogs.description,
        oldValues: sql<Record<string, unknown> | null>`null`,
        newValues: sql<Record<string, unknown> | null>`null`,
        metadata: sql<Record<string, unknown> | null>`null`,
        requestId: auditLogs.requestId,
        sessionId: auditLogs.sessionId,
        ipAddress: auditLogs.ipAddress,
        userAgent: auditLogs.userAgent,
        createdAt: auditLogs.createdAt,
        userName: users.name,
        agencyName: agencies.name
      })
      .from(auditLogs)
      .leftJoin(users, eq(auditLogs.userId, users.id))
      .leftJoin(agencies, eq(auditLogs.agencyId, agencies.id))
      .where(conditions.length ? and(...conditions) : undefined)
      .orderBy(direction(sortColumn))
      .limit(filters.pageSize ?? 25)
      .offset(((filters.page ?? 1) - 1) * (filters.pageSize ?? 25));

    const [{ total }] = await db
      .select({ total: count() })
      .from(auditLogs)
      .where(conditions.length ? and(...conditions) : undefined);

    return { rows: rows as AuditRow[], total: Number(total ?? 0) };
  } catch (error) {
    if (!isMissingAuditColumnError(error)) throw error;
    return fetchLegacyAuditRows(filters, legacyAgencyId);
  }
}

async function fetchActivityRows(conditions: ReturnType<typeof baseActivityConditions>, filters: ActivityFilters) {
  const rows = await db
    .select({
      id: activityLogs.id,
      agencyId: activityLogs.agencyId,
      userId: activityLogs.userId,
      module: activityLogs.module,
      action: activityLogs.action,
      title: activityLogs.title,
      description: activityLogs.description,
      entityType: activityLogs.entityType,
      entityId: activityLogs.entityId,
      metadata: activityLogs.metadata,
      createdAt: activityLogs.createdAt,
      userName: users.name
    })
    .from(activityLogs)
    .leftJoin(users, eq(activityLogs.userId, users.id))
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(activityLogs.createdAt))
    .limit(filters.pageSize ?? 25)
    .offset(((filters.page ?? 1) - 1) * (filters.pageSize ?? 25));

  const [{ total }] = await db
    .select({ total: count() })
    .from(activityLogs)
    .where(conditions.length ? and(...conditions) : undefined);

  return { rows: rows as ActivityRow[], total: Number(total ?? 0) };
}

export async function listAgencyAuditLogs(context: TenantContext, filters: AuditListFilters) {
  return fetchAuditRows(baseAuditConditions(filters, context.agencyId), filters, context.agencyId);
}

export async function getAgencyAuditLogById(context: TenantContext, auditLogId: string) {
  try {
    const [row] = await db
      .select({
        id: auditLogs.id,
        agencyId: auditLogs.agencyId,
        userId: auditLogs.userId,
        action: auditLogs.action,
        entityType: auditLogs.entityType,
        entityId: auditLogs.entityId,
        severity: auditLogs.severity,
        module: auditLogs.module,
        description: auditLogs.description,
        oldValues: auditLogs.oldValues,
        newValues: auditLogs.newValues,
        metadata: auditLogs.metadata,
        requestId: auditLogs.requestId,
        sessionId: auditLogs.sessionId,
        ipAddress: auditLogs.ipAddress,
        userAgent: auditLogs.userAgent,
        createdAt: auditLogs.createdAt,
        userName: users.name,
        agencyName: agencies.name
      })
      .from(auditLogs)
      .leftJoin(users, eq(auditLogs.userId, users.id))
      .leftJoin(agencies, eq(auditLogs.agencyId, agencies.id))
      .where(and(eq(auditLogs.id, auditLogId), eq(auditLogs.agencyId, context.agencyId)))
      .limit(1);
    return row ?? null;
  } catch (error) {
    if (!isMissingAuditColumnError(error)) throw error;
    const [row] = await db
      .select({
        id: auditLogs.id,
        agencyId: auditLogs.agencyId,
        userId: auditLogs.userId,
        action: auditLogs.action,
        entityType: auditLogs.entityType,
        entityId: auditLogs.entityId,
        severity: sql<AuditRow["severity"]>`'LOW'`,
        module: sql<string>`'SYSTEM'`,
        description: sql<string | null>`null`,
        oldValues: auditLogs.oldValues,
        newValues: auditLogs.newValues,
        metadata: sql<Record<string, unknown> | null>`null`,
        requestId: sql<string | null>`null`,
        sessionId: sql<string | null>`null`,
        ipAddress: sql<string | null>`null`,
        userAgent: sql<string | null>`null`,
        createdAt: auditLogs.createdAt,
        userName: users.name,
        agencyName: agencies.name
      })
      .from(auditLogs)
      .leftJoin(users, eq(auditLogs.userId, users.id))
      .leftJoin(agencies, eq(auditLogs.agencyId, agencies.id))
      .where(and(eq(auditLogs.id, auditLogId), eq(auditLogs.agencyId, context.agencyId)))
      .limit(1);
    return row ?? null;
  }
}

export async function getAgencyActivity(context: TenantContext, filters: ActivityFilters) {
  return fetchActivityRows(baseActivityConditions(filters, context.agencyId), filters);
}

export async function getAgencyAuditSummary(context: TenantContext, filters: AuditListFilters = {}): Promise<AuditSummary> {
  const conditions = baseAuditConditions(filters, context.agencyId);
  try {
    const totalEvents = await db.select({ total: count() }).from(auditLogs).where(conditions.length ? and(...conditions) : undefined).then((rows) => Number(rows[0]?.total ?? 0));
    const criticalEvents = await db
      .select({ total: count() })
      .from(auditLogs)
      .where(and(eq(auditLogs.agencyId, context.agencyId), eq(auditLogs.severity, "CRITICAL")))
      .then((rows) => Number(rows[0]?.total ?? 0));
    const highRiskActions = await db
      .select({ total: count() })
      .from(auditLogs)
      .where(and(eq(auditLogs.agencyId, context.agencyId), inArray(auditLogs.severity, ["HIGH", "CRITICAL"])))
      .then((rows) => Number(rows[0]?.total ?? 0));
    const exportsThisMonth = await db
      .select({ total: count() })
      .from(auditLogs)
      .where(and(eq(auditLogs.agencyId, context.agencyId), gte(auditLogs.createdAt, new Date(new Date().getFullYear(), new Date().getMonth(), 1)), like(auditLogs.action, "%EXPORTED%")))
      .then((rows) => Number(rows[0]?.total ?? 0));
    const failedSecurityEvents = await db
      .select({ total: count() })
      .from(auditLogs)
      .where(and(eq(auditLogs.agencyId, context.agencyId), inArray(auditLogs.severity, ["HIGH", "CRITICAL"]), or(like(auditLogs.action, "%FAILED%"), like(auditLogs.action, "%DENIED%"), like(auditLogs.action, "%UNAUTHORIZED%"), like(auditLogs.action, "%ESCALATION%"))))
      .then((rows) => Number(rows[0]?.total ?? 0));
    const countExpr = sql<number>`count(${auditLogs.id})`;
    const topUsers = await db
      .select({ userId: auditLogs.userId, userName: users.name, count: countExpr })
      .from(auditLogs)
      .leftJoin(users, eq(auditLogs.userId, users.id))
      .where(eq(auditLogs.agencyId, context.agencyId))
      .groupBy(auditLogs.userId, users.name)
      .orderBy(desc(countExpr))
      .limit(5);
    return {
      totalEvents,
      criticalEvents,
      highRiskActions,
      exportsThisMonth,
      failedSecurityEvents,
      topAgencies: [{ agencyId: context.agencyId, agencyName: null, count: totalEvents }],
      topUsers: topUsers.map((row) => ({ userId: row.userId, userName: row.userName, count: Number(row.count) }))
    };
  } catch (error) {
    if (!isMissingAuditColumnError(error)) throw error;
    const legacyConditions = baseLegacyAuditConditions(filters, context.agencyId);
    const totalEvents = await db.select({ total: count() }).from(auditLogs).where(legacyConditions.length ? and(...legacyConditions) : undefined).then((rows) => Number(rows[0]?.total ?? 0));
    const exportsThisMonth = await db
      .select({ total: count() })
      .from(auditLogs)
      .where(and(eq(auditLogs.agencyId, context.agencyId), gte(auditLogs.createdAt, new Date(new Date().getFullYear(), new Date().getMonth(), 1)), like(auditLogs.action, "%EXPORTED%")))
      .then((rows) => Number(rows[0]?.total ?? 0));
    const failedSecurityEvents = await db
      .select({ total: count() })
      .from(auditLogs)
      .where(and(eq(auditLogs.agencyId, context.agencyId), or(like(auditLogs.action, "%FAILED%"), like(auditLogs.action, "%DENIED%"), like(auditLogs.action, "%UNAUTHORIZED%"), like(auditLogs.action, "%ESCALATION%"))))
      .then((rows) => Number(rows[0]?.total ?? 0));
    const countExpr = sql<number>`count(${auditLogs.id})`;
    const topUsers = await db
      .select({ userId: auditLogs.userId, userName: users.name, count: countExpr })
      .from(auditLogs)
      .leftJoin(users, eq(auditLogs.userId, users.id))
      .where(eq(auditLogs.agencyId, context.agencyId))
      .groupBy(auditLogs.userId, users.name)
      .orderBy(desc(countExpr))
      .limit(5);
    return {
      totalEvents,
      criticalEvents: 0,
      highRiskActions: failedSecurityEvents,
      exportsThisMonth,
      failedSecurityEvents,
      topAgencies: [{ agencyId: context.agencyId, agencyName: null, count: totalEvents }],
      topUsers: topUsers.map((row) => ({ userId: row.userId, userName: row.userName, count: Number(row.count) }))
    };
  }
}

export async function exportAgencyAuditLogs(context: TenantContext, filters: AuditListFilters): Promise<AuditExportResult> {
  const rows = await listAgencyAuditLogs(context, { ...filters, page: 1, pageSize: 1000 });
  const mapped = mapAuditRowsForExport(
    rows.rows.map((row) => ({
      createdAt: row.createdAt.toISOString(),
      agencyName: row.agencyName,
      userName: row.userName,
      module: row.module,
      action: row.action,
      entityType: row.entityType,
      entityId: row.entityId,
      severity: row.severity,
      description: row.description,
      ipAddress: row.ipAddress,
      userAgent: row.userAgent
    }))
  );
  return {
    filename: buildAuditExportFilename("agency", "csv"),
    format: "csv",
    rows: mapped
  };
}

export async function listPlatformAuditLogs(filters: AuditListFilters) {
  return fetchAuditRows(baseAuditConditions(filters), filters);
}

export async function getPlatformAuditLogById(auditLogId: string) {
  const [row] = await db
    .select({
      id: auditLogs.id,
      agencyId: auditLogs.agencyId,
      userId: auditLogs.userId,
      action: auditLogs.action,
      entityType: auditLogs.entityType,
      entityId: auditLogs.entityId,
      severity: auditLogs.severity,
      module: auditLogs.module,
      description: auditLogs.description,
      oldValues: auditLogs.oldValues,
      newValues: auditLogs.newValues,
      metadata: auditLogs.metadata,
      requestId: auditLogs.requestId,
      sessionId: auditLogs.sessionId,
      ipAddress: auditLogs.ipAddress,
      userAgent: auditLogs.userAgent,
      createdAt: auditLogs.createdAt,
      userName: users.name,
      agencyName: agencies.name
    })
    .from(auditLogs)
    .leftJoin(users, eq(auditLogs.userId, users.id))
    .leftJoin(agencies, eq(auditLogs.agencyId, agencies.id))
    .where(eq(auditLogs.id, auditLogId))
    .limit(1);
  return row ?? null;
}

export async function getPlatformActivity(filters: ActivityFilters) {
  return fetchActivityRows(baseActivityConditions(filters), filters);
}

export async function getSecurityEvents(filters: AuditListFilters) {
  const securityFilters = {
    ...filters,
    severity: filters.severity ?? "CRITICAL"
  } satisfies AuditListFilters;
  const conditions = baseAuditConditions(securityFilters);
  conditions.push(inArray(auditLogs.severity, ["HIGH", "CRITICAL"]));
  const result = await fetchAuditRows(conditions, securityFilters);
  return result;
}

export async function getPlatformAuditSummary(filters: AuditListFilters = {}): Promise<AuditSummary> {
  const conditions = baseAuditConditions(filters);
  const totalEvents = await db.select({ total: count() }).from(auditLogs).where(conditions.length ? and(...conditions) : undefined).then((rows) => Number(rows[0]?.total ?? 0));
  const criticalEvents = await db.select({ total: count() }).from(auditLogs).where(eq(auditLogs.severity, "CRITICAL")).then((rows) => Number(rows[0]?.total ?? 0));
  const highRiskActions = await db.select({ total: count() }).from(auditLogs).where(inArray(auditLogs.severity, ["HIGH", "CRITICAL"])).then((rows) => Number(rows[0]?.total ?? 0));
  const exportsThisMonth = await db
    .select({ total: count() })
    .from(auditLogs)
    .where(and(gte(auditLogs.createdAt, new Date(new Date().getFullYear(), new Date().getMonth(), 1)), like(auditLogs.action, "%EXPORTED%")))
    .then((rows) => Number(rows[0]?.total ?? 0));
  const failedSecurityEvents = await db
    .select({ total: count() })
    .from(auditLogs)
    .where(and(inArray(auditLogs.severity, ["HIGH", "CRITICAL"]), or(like(auditLogs.action, "%FAILED%"), like(auditLogs.action, "%DENIED%"), like(auditLogs.action, "%UNAUTHORIZED%"), like(auditLogs.action, "%ESCALATION%"))))
    .then((rows) => Number(rows[0]?.total ?? 0));
  const countExpr = sql<number>`count(${auditLogs.id})`;
  const topAgencies = await db
    .select({ agencyId: auditLogs.agencyId, agencyName: agencies.name, count: countExpr })
    .from(auditLogs)
    .leftJoin(agencies, eq(auditLogs.agencyId, agencies.id))
    .groupBy(auditLogs.agencyId, agencies.name)
    .orderBy(desc(countExpr))
    .limit(5);
  const topUsers = await db
    .select({ userId: auditLogs.userId, userName: users.name, count: countExpr })
    .from(auditLogs)
    .leftJoin(users, eq(auditLogs.userId, users.id))
    .groupBy(auditLogs.userId, users.name)
    .orderBy(desc(countExpr))
    .limit(5);
  return {
    totalEvents,
    criticalEvents,
    highRiskActions,
    exportsThisMonth,
    failedSecurityEvents,
    topAgencies: topAgencies.map((row) => ({ agencyId: row.agencyId, agencyName: row.agencyName, count: Number(row.count) })),
    topUsers: topUsers.map((row) => ({ userId: row.userId, userName: row.userName, count: Number(row.count) }))
  };
}

export async function exportPlatformAuditLogs(filters: AuditListFilters): Promise<AuditExportResult> {
  const rows = await listPlatformAuditLogs({ ...filters, page: 1, pageSize: 1000 });
  const mapped = mapAuditRowsForExport(
    rows.rows.map((row) => ({
      createdAt: row.createdAt.toISOString(),
      agencyName: row.agencyName,
      userName: row.userName,
      module: row.module,
      action: row.action,
      entityType: row.entityType,
      entityId: row.entityId,
      severity: row.severity,
      description: row.description,
      ipAddress: row.ipAddress,
      userAgent: row.userAgent
    }))
  );
  return {
    filename: buildAuditExportFilename("platform", "csv"),
    format: "csv",
    rows: mapped
  };
}

export async function getEntityActivity(context: AnyTenantContext, entityType: string, entityId: string) {
  const conditions = [eq(activityLogs.entityType, entityType), eq(activityLogs.entityId, entityId)];
  if (context.userRole !== "SUPER_ADMIN") conditions.unshift(eq(activityLogs.agencyId, context.agencyId));
  return fetchActivityRows(conditions as ReturnType<typeof baseActivityConditions>, { page: 1, pageSize: 50 });
}

export async function getUserActivity(context: AnyTenantContext, userId: string) {
  const conditions = [eq(activityLogs.userId, userId)];
  if (context.userRole !== "SUPER_ADMIN") conditions.unshift(eq(activityLogs.agencyId, context.agencyId));
  return fetchActivityRows(conditions as ReturnType<typeof baseActivityConditions>, { page: 1, pageSize: 50 });
}

export async function cleanupOldAuditLogs(options: { retentionDays?: number } = {}) {
  return cleanupOldAuditLogsImpl(options);
}

export {
  auditAction,
  createActivityLog,
  createAuditLog,
  createSecurityAuditLog,
  extractAuditEntityDescription,
  AUDIT_ACTIONS
};
