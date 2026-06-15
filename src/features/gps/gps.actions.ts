"use server";

import { revalidatePath } from "next/cache";
import { requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";
import { getUserPermissionKeys } from "@/features/permissions/permissions.service";
import { createGpsMappingSchema, createGpsProviderSchema, gpsMappingIdSchema, gpsProviderIdSchema, updateGpsMappingSchema, updateGpsProviderSchema } from "./gps.schema";
import { createGpsMapping, createGpsProvider, deactivateGpsProvider, deleteGpsMapping, runGpsAlertCheck, syncGps, updateGpsMapping, updateGpsProvider } from "./gps.service";
import type { GpsActionResult, GpsContext } from "./gps.types";

async function ctx(permission: string): Promise<GpsContext> {
  const tenant = await requireTenant();
  await requirePermission(permission);
  return { agencyId: tenant.agencyId, userId: tenant.userId, userRole: tenant.userRole, permissions: await getUserPermissionKeys(tenant.userId) };
}
const vals = (fd: FormData, keys: string[]) => Object.fromEntries(keys.map((key) => [key, fd.get(key) || undefined]));
const err = <T = unknown>(error: unknown): GpsActionResult<T> => error && typeof error === "object" && "flatten" in error && typeof error.flatten === "function" ? { success: false, error: "Validation failed.", fieldErrors: error.flatten().fieldErrors } : { success: false, error: error instanceof Error ? error.message : "Something went wrong." };
function rv() { revalidatePath("/agency/gps"); revalidatePath("/agency/dashboard"); revalidatePath("/agency/vehicles"); }

export async function createGpsProviderAction(fd: FormData): Promise<GpsActionResult> {
  try { const c = await ctx("gps.manage"); const p = createGpsProviderSchema.parse({ ...vals(fd, ["name", "apiBaseUrl", "apiKeyEncrypted"]), isActive: fd.get("isActive") !== "false" }); await createGpsProvider(c, p); rv(); return { success: true, message: "GPS provider created." }; } catch (e) { return err(e); }
}
export async function updateGpsProviderAction(fd: FormData): Promise<GpsActionResult> {
  try { const c = await ctx("gps.manage"); const p = updateGpsProviderSchema.parse({ ...vals(fd, ["id", "name", "apiBaseUrl", "apiKeyEncrypted"]), isActive: fd.get("isActive") !== "false" }); await updateGpsProvider(c, p); rv(); return { success: true, message: "GPS provider updated." }; } catch (e) { return err(e); }
}
export async function deactivateGpsProviderAction(fd: FormData): Promise<GpsActionResult> {
  try { const c = await ctx("gps.manage"); const p = gpsProviderIdSchema.parse({ id: fd.get("id") }); await deactivateGpsProvider(c, p.id); rv(); return { success: true, message: "GPS provider deactivated." }; } catch (e) { return err(e); }
}
export async function createGpsMappingAction(fd: FormData): Promise<GpsActionResult> {
  try { const c = await ctx("gps.manage"); const p = createGpsMappingSchema.parse(vals(fd, ["vehicleId", "providerId", "deviceId", "lastLatitude", "lastLongitude", "lastSpeed"])); await createGpsMapping(c, p); rv(); return { success: true, message: "GPS vehicle mapping created." }; } catch (e) { return err(e); }
}
export async function updateGpsMappingAction(fd: FormData): Promise<GpsActionResult> {
  try { const c = await ctx("gps.manage"); const p = updateGpsMappingSchema.parse(vals(fd, ["id", "vehicleId", "providerId", "deviceId", "lastLatitude", "lastLongitude", "lastSpeed"])); await updateGpsMapping(c, p); rv(); return { success: true, message: "GPS vehicle mapping updated." }; } catch (e) { return err(e); }
}
export async function deleteGpsMappingAction(fd: FormData): Promise<GpsActionResult> {
  try { const c = await ctx("gps.manage"); const p = gpsMappingIdSchema.parse({ id: fd.get("id") }); await deleteGpsMapping(c, p.id); rv(); return { success: true, message: "GPS mapping deleted." }; } catch (e) { return err(e); }
}
export async function syncGpsAction(fd: FormData): Promise<GpsActionResult> {
  try { const c = await ctx("gps.sync"); const mappingId = String(fd.get("id") || "") || undefined; await syncGps(c, mappingId); rv(); return { success: true, message: "GPS sync queued." }; } catch (e) { return err(e); }
}
export async function checkGpsAlertsAction(): Promise<GpsActionResult> {
  try { const c = await ctx("gps.sync"); const result = await runGpsAlertCheck(c); rv(); return { success: true, message: `Checked ${result.checked} mappings. Stale: ${result.stale}.` }; } catch (e) { return err(e); }
}
