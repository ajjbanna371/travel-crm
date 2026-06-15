import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { gpsVehicleMappings, notifications } from "@/db/schema";
import { JOB_NAMES, QUEUE_NAMES } from "@/features/jobs/jobs.constants";
import { addJob } from "@/lib/queue";

export async function queueGpsSync(payload: { agencyId?: string; mappingId?: string }) {
  return addJob(QUEUE_NAMES.gps, payload.mappingId ? JOB_NAMES.SYNC_GPS_VEHICLE : JOB_NAMES.SYNC_ALL_GPS_VEHICLES, payload);
}

export async function syncGpsVehicleJob(payload: Record<string, unknown>) {
  const agencyId = String(payload.agencyId ?? "");
  const mappingId = String(payload.mappingId ?? "");
  const [mapping] = await db.select().from(gpsVehicleMappings).where(and(eq(gpsVehicleMappings.id, mappingId), eq(gpsVehicleMappings.agencyId, agencyId))).limit(1);
  if (!mapping) throw new Error("GPS mapping not found for agency.");
  await db.update(gpsVehicleMappings).set({ lastLocationAt: new Date(), updatedAt: new Date() }).where(eq(gpsVehicleMappings.id, mapping.id));
  return { synced: 1 };
}

export async function syncAllGpsVehiclesJob(payload: Record<string, unknown>) {
  const agencyId = payload.agencyId ? String(payload.agencyId) : undefined;
  const rows = agencyId ? await db.select().from(gpsVehicleMappings).where(eq(gpsVehicleMappings.agencyId, agencyId)) : await db.select().from(gpsVehicleMappings);
  for (const mapping of rows) await db.update(gpsVehicleMappings).set({ lastLocationAt: new Date(), updatedAt: new Date() }).where(eq(gpsVehicleMappings.id, mapping.id));
  return { synced: rows.length };
}

export async function gpsAlertCheckJob(payload: Record<string, unknown>) {
  const agencyId = payload.agencyId ? String(payload.agencyId) : undefined;
  const rows = agencyId ? await db.select().from(gpsVehicleMappings).where(eq(gpsVehicleMappings.agencyId, agencyId)) : await db.select().from(gpsVehicleMappings);
  const stale = rows.filter((row) => !row.lastLocationAt || Date.now() - row.lastLocationAt.getTime() > 60 * 60 * 1000);
  if (stale.length) {
    await db.insert(notifications).values(stale.map((row) => ({ agencyId: row.agencyId, title: "GPS sync alert", message: `GPS device ${row.deviceId} has stale location data.`, type: "WARNING" as const, metadata: { mappingId: row.id } })));
  }
  return { checked: rows.length, stale: stale.length };
}
