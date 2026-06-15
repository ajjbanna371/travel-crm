import { and, count, desc, eq, isNull, like, or, sql } from "drizzle-orm";
import { db } from "@/db";
import { gpsProviders, gpsVehicleMappings, vehicles } from "@/db/schema";
import { createAuditLog } from "@/lib/audit";
import { gpsAlertCheckJob, queueGpsSync } from "./gps.queue";
import { GPS_AUDIT_EVENTS } from "./gps.constants";
import type { CreateGpsMappingInput, CreateGpsProviderInput, GpsFiltersInput, UpdateGpsMappingInput, UpdateGpsProviderInput } from "./gps.schema";
import type { GpsContext } from "./gps.types";

const clean = (value?: string | null) => value && value.trim() ? value.trim() : null;
const decimal = (value?: number) => value === undefined || value === null ? null : String(value);

async function assertVehicle(context: GpsContext, vehicleId: string) {
  const [vehicle] = await db.select({ id: vehicles.id }).from(vehicles).where(and(eq(vehicles.id, vehicleId), eq(vehicles.agencyId, context.agencyId), isNull(vehicles.deletedAt))).limit(1);
  if (!vehicle) throw new Error("Vehicle must belong to this agency.");
  return vehicle;
}

async function assertProvider(context: GpsContext, providerId: string) {
  const [provider] = await db.select().from(gpsProviders).where(and(eq(gpsProviders.id, providerId), eq(gpsProviders.agencyId, context.agencyId))).limit(1);
  if (!provider) throw new Error("GPS provider not found.");
  return provider;
}

async function assertMapping(context: GpsContext, mappingId: string) {
  const [mapping] = await db.select().from(gpsVehicleMappings).where(and(eq(gpsVehicleMappings.id, mappingId), eq(gpsVehicleMappings.agencyId, context.agencyId))).limit(1);
  if (!mapping) throw new Error("GPS mapping not found.");
  return mapping;
}

export async function listGpsProviders(context: GpsContext, filters: GpsFiltersInput = {}) {
  const where = [eq(gpsProviders.agencyId, context.agencyId)];
  if (filters.search) where.push(or(like(gpsProviders.name, `%${filters.search}%`), like(gpsProviders.apiBaseUrl, `%${filters.search}%`))!);
  if (filters.active) where.push(eq(gpsProviders.isActive, filters.active === "true"));
  return db.select({ id: gpsProviders.id, name: gpsProviders.name, apiBaseUrl: gpsProviders.apiBaseUrl, isActive: gpsProviders.isActive, mappingsCount: count(gpsVehicleMappings.id), createdAt: gpsProviders.createdAt }).from(gpsProviders).leftJoin(gpsVehicleMappings, and(eq(gpsVehicleMappings.providerId, gpsProviders.id), eq(gpsVehicleMappings.agencyId, context.agencyId))).where(and(...where)).groupBy(gpsProviders.id).orderBy(desc(gpsProviders.createdAt));
}

export async function listGpsMappings(context: GpsContext, filters: GpsFiltersInput = {}) {
  const where = [eq(gpsVehicleMappings.agencyId, context.agencyId)];
  if (filters.search) {
    const term = `%${filters.search}%`;
    where.push(or(like(gpsVehicleMappings.deviceId, term), like(vehicles.name, term), like(vehicles.number, term), like(gpsProviders.name, term))!);
  }
  if (filters.active) where.push(eq(gpsProviders.isActive, filters.active === "true"));
  return db.select({
    id: gpsVehicleMappings.id,
    vehicleId: gpsVehicleMappings.vehicleId,
    vehicleName: vehicles.name,
    vehicleNumber: vehicles.number,
    providerId: gpsVehicleMappings.providerId,
    providerName: gpsProviders.name,
    providerActive: gpsProviders.isActive,
    deviceId: gpsVehicleMappings.deviceId,
    lastLatitude: gpsVehicleMappings.lastLatitude,
    lastLongitude: gpsVehicleMappings.lastLongitude,
    lastSpeed: gpsVehicleMappings.lastSpeed,
    lastLocationAt: gpsVehicleMappings.lastLocationAt,
    isStale: sql<boolean>`case when ${gpsVehicleMappings.lastLocationAt} is null or ${gpsVehicleMappings.lastLocationAt} < date_sub(now(), interval 1 hour) then true else false end`,
    createdAt: gpsVehicleMappings.createdAt
  }).from(gpsVehicleMappings).innerJoin(vehicles, and(eq(gpsVehicleMappings.vehicleId, vehicles.id), eq(vehicles.agencyId, context.agencyId), isNull(vehicles.deletedAt))).innerJoin(gpsProviders, and(eq(gpsVehicleMappings.providerId, gpsProviders.id), eq(gpsProviders.agencyId, context.agencyId))).where(and(...where)).orderBy(desc(gpsVehicleMappings.createdAt));
}

export async function getGpsDashboard(context: GpsContext) {
  const [summary] = await db.select({ providers: count(gpsProviders.id), activeProviders: sql<number>`sum(case when ${gpsProviders.isActive} = true then 1 else 0 end)` }).from(gpsProviders).where(eq(gpsProviders.agencyId, context.agencyId));
  const [mappingSummary] = await db.select({ mappings: count(gpsVehicleMappings.id), stale: sql<number>`sum(case when ${gpsVehicleMappings.lastLocationAt} is null or ${gpsVehicleMappings.lastLocationAt} < date_sub(now(), interval 1 hour) then 1 else 0 end)` }).from(gpsVehicleMappings).where(eq(gpsVehicleMappings.agencyId, context.agencyId));
  return { providers: Number(summary?.providers ?? 0), activeProviders: Number(summary?.activeProviders ?? 0), mappings: Number(mappingSummary?.mappings ?? 0), stale: Number(mappingSummary?.stale ?? 0) };
}

export async function createGpsProvider(context: GpsContext, data: CreateGpsProviderInput) {
  const [provider] = await db.insert(gpsProviders).values({ agencyId: context.agencyId, name: data.name, apiBaseUrl: data.apiBaseUrl, apiKeyEncrypted: data.apiKeyEncrypted, isActive: data.isActive }).returning();
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: GPS_AUDIT_EVENTS.PROVIDER_CREATED, entityType: "GPSProvider", entityId: provider.id, newValues: provider });
  return provider;
}

export async function updateGpsProvider(context: GpsContext, data: UpdateGpsProviderInput) {
  const old = await assertProvider(context, data.id);
  const [provider] = await db.update(gpsProviders).set({ name: data.name, apiBaseUrl: data.apiBaseUrl, apiKeyEncrypted: data.apiKeyEncrypted, isActive: data.isActive, updatedAt: new Date() }).where(and(eq(gpsProviders.id, data.id), eq(gpsProviders.agencyId, context.agencyId))).returning();
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: GPS_AUDIT_EVENTS.PROVIDER_UPDATED, entityType: "GPSProvider", entityId: data.id, oldValues: old, newValues: provider });
  return provider;
}

export async function deactivateGpsProvider(context: GpsContext, providerId: string) {
  const old = await assertProvider(context, providerId);
  const [provider] = await db.update(gpsProviders).set({ isActive: false, updatedAt: new Date() }).where(and(eq(gpsProviders.id, providerId), eq(gpsProviders.agencyId, context.agencyId))).returning();
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: GPS_AUDIT_EVENTS.PROVIDER_DEACTIVATED, entityType: "GPSProvider", entityId: providerId, oldValues: old, newValues: provider });
  return provider;
}

export async function createGpsMapping(context: GpsContext, data: CreateGpsMappingInput) {
  await assertVehicle(context, data.vehicleId);
  await assertProvider(context, data.providerId);
  const [mapping] = await db.insert(gpsVehicleMappings).values({ agencyId: context.agencyId, vehicleId: data.vehicleId, providerId: data.providerId, deviceId: data.deviceId, lastLatitude: decimal(data.lastLatitude), lastLongitude: decimal(data.lastLongitude), lastSpeed: decimal(data.lastSpeed), lastLocationAt: data.lastLatitude && data.lastLongitude ? new Date() : null }).returning();
  await db.update(vehicles).set({ gpsDeviceId: data.deviceId, updatedAt: new Date() }).where(and(eq(vehicles.id, data.vehicleId), eq(vehicles.agencyId, context.agencyId)));
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: GPS_AUDIT_EVENTS.MAPPING_CREATED, entityType: "GPSMapping", entityId: mapping.id, newValues: mapping });
  return mapping;
}

export async function updateGpsMapping(context: GpsContext, data: UpdateGpsMappingInput) {
  const old = await assertMapping(context, data.id);
  await assertVehicle(context, data.vehicleId);
  await assertProvider(context, data.providerId);
  const [mapping] = await db.update(gpsVehicleMappings).set({ vehicleId: data.vehicleId, providerId: data.providerId, deviceId: data.deviceId, lastLatitude: decimal(data.lastLatitude), lastLongitude: decimal(data.lastLongitude), lastSpeed: decimal(data.lastSpeed), lastLocationAt: data.lastLatitude && data.lastLongitude ? new Date() : old.lastLocationAt, updatedAt: new Date() }).where(and(eq(gpsVehicleMappings.id, data.id), eq(gpsVehicleMappings.agencyId, context.agencyId))).returning();
  await db.update(vehicles).set({ gpsDeviceId: data.deviceId, updatedAt: new Date() }).where(and(eq(vehicles.id, data.vehicleId), eq(vehicles.agencyId, context.agencyId)));
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: GPS_AUDIT_EVENTS.MAPPING_UPDATED, entityType: "GPSMapping", entityId: data.id, oldValues: old, newValues: mapping });
  return mapping;
}

export async function deleteGpsMapping(context: GpsContext, mappingId: string) {
  const old = await assertMapping(context, mappingId);
  await db.delete(gpsVehicleMappings).where(and(eq(gpsVehicleMappings.id, mappingId), eq(gpsVehicleMappings.agencyId, context.agencyId)));
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: GPS_AUDIT_EVENTS.MAPPING_DELETED, entityType: "GPSMapping", entityId: mappingId, oldValues: old });
}

export async function syncGps(context: GpsContext, mappingId?: string) {
  if (mappingId) await assertMapping(context, mappingId);
  const job = await queueGpsSync({ agencyId: context.agencyId, mappingId });
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: GPS_AUDIT_EVENTS.SYNC_QUEUED, entityType: "GPSMapping", entityId: mappingId ?? null, newValues: job });
  return job;
}

export async function runGpsAlertCheck(context: GpsContext) {
  const result = await gpsAlertCheckJob({ agencyId: context.agencyId });
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: GPS_AUDIT_EVENTS.ALERT_CHECKED, entityType: "GPSMapping", newValues: result });
  return result;
}

export async function getGpsVehicleOptions(context: GpsContext) {
  return db.select({ id: vehicles.id, name: vehicles.name, number: vehicles.number, gpsDeviceId: vehicles.gpsDeviceId }).from(vehicles).where(and(eq(vehicles.agencyId, context.agencyId), isNull(vehicles.deletedAt))).orderBy(vehicles.name);
}
