"use server";

import { revalidatePath } from "next/cache";
import { requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";
import { getUserPermissionKeys } from "@/features/permissions/permissions.service";
import { createFastagAccountByVehicleNumberSchema, createFastagAccountSchema, createFastagTransactionSchema, fastagAccountIdSchema, fastagFiltersSchema, requestFastagOtpSchema, updateFastagAccountSchema, verifyFastagOtpSchema } from "./fastag.schema";
import { clearFastagTransactions, createFastagAccount, createFastagAccountByVehicleNumber, createFastagTransaction, deactivateFastagAccount, exportFastagReceipt, requestFastagOtpLogin, runFastagLowBalanceCheck, syncFastag, updateFastagAccount, verifyFastagOtpAndImport } from "./fastag.service";
import type { FastagActionResult, FastagContext } from "./fastag.types";

async function ctx(permission: string): Promise<FastagContext> {
  const tenant = await requireTenant();
  await requirePermission(permission);
  return { agencyId: tenant.agencyId, userId: tenant.userId, userRole: tenant.userRole, permissions: await getUserPermissionKeys(tenant.userId) };
}
const vals = (fd: FormData, keys: string[]) => Object.fromEntries(keys.map((key) => [key, fd.get(key) || undefined]));
const err = <T = unknown>(error: unknown): FastagActionResult<T> => error && typeof error === "object" && "flatten" in error && typeof error.flatten === "function" ? { success: false, error: "Validation failed.", fieldErrors: error.flatten().fieldErrors } : { success: false, error: error instanceof Error ? error.message : "Something went wrong." };
function rv() { revalidatePath("/agency/fastag"); revalidatePath("/agency/dashboard"); revalidatePath("/agency/vehicles"); }

export async function createFastagAccountAction(fd: FormData): Promise<FastagActionResult> {
  try { const c = await ctx("fastag.manage"); const p = createFastagAccountSchema.parse({ ...vals(fd, ["vehicleId", "fastagId", "provider", "currentBalance"]), isActive: fd.get("isActive") !== "false" }); await createFastagAccount(c, p); rv(); return { success: true, message: "FASTag account created." }; } catch (e) { return err(e); }
}
export async function createFastagAccountByVehicleNumberAction(fd: FormData): Promise<FastagActionResult> {
  try { const c = await ctx("fastag.manage"); const p = createFastagAccountByVehicleNumberSchema.parse({ ...vals(fd, ["vehicleNumber", "fastagId", "provider", "currentBalance"]), isActive: fd.get("isActive") !== "false" }); await createFastagAccountByVehicleNumber(c, p); rv(); return { success: true, message: "FASTag account linked to vehicle number." }; } catch (e) { return err(e); }
}
export async function updateFastagAccountAction(fd: FormData): Promise<FastagActionResult> {
  try { const c = await ctx("fastag.manage"); const p = updateFastagAccountSchema.parse({ ...vals(fd, ["id", "vehicleId", "fastagId", "provider", "currentBalance"]), isActive: fd.get("isActive") !== "false" }); await updateFastagAccount(c, p); rv(); return { success: true, message: "FASTag account updated." }; } catch (e) { return err(e); }
}
export async function deactivateFastagAccountAction(fd: FormData): Promise<FastagActionResult> {
  try { const c = await ctx("fastag.manage"); const p = fastagAccountIdSchema.parse({ id: fd.get("id") }); await deactivateFastagAccount(c, p.id); rv(); return { success: true, message: "FASTag account deactivated." }; } catch (e) { return err(e); }
}
export async function createFastagTransactionAction(fd: FormData): Promise<FastagActionResult> {
  try { const c = await ctx("fastag.manage"); const p = createFastagTransactionSchema.parse(vals(fd, ["fastagAccountId", "amount", "tollPlaza", "transactionDate", "paymentMode", "providerTransactionId", "driverName", "notes"])); await createFastagTransaction(c, p); rv(); return { success: true, message: "FASTag transaction added." }; } catch (e) { return err(e); }
}
export async function clearFastagTransactionsAction(fd: FormData): Promise<FastagActionResult<{ count: number }>> {
  try { const c = await ctx("fastag.manage"); const p = fastagFiltersSchema.pick({ accountId: true, from: true, to: true }).parse(vals(fd, ["accountId", "from", "to"])); const result = await clearFastagTransactions(c, p); rv(); return { success: true, message: `Cleared ${result.count} FASTag transactions.`, data: result }; } catch (e) { return err(e); }
}
export async function requestFastagOtpAction(fd: FormData): Promise<FastagActionResult<{ requestId: string; maskedMobile?: string | null }>> {
  try { const c = await ctx("fastag.sync"); const p = requestFastagOtpSchema.parse(vals(fd, ["vehicleNumber"])); const result = await requestFastagOtpLogin(c, p); return { success: true, message: result.maskedMobile ? `OTP sent to ${result.maskedMobile}.` : "OTP sent.", data: { requestId: result.requestId, maskedMobile: result.maskedMobile } }; } catch (e) { return err(e); }
}
export async function verifyFastagOtpAction(fd: FormData): Promise<FastagActionResult<{ accountId: string; imported: number }>> {
  try { const c = await ctx("fastag.sync"); const p = verifyFastagOtpSchema.parse(vals(fd, ["vehicleNumber", "requestId", "otp", "from", "to"])); const result = await verifyFastagOtpAndImport(c, p); rv(); return { success: true, message: `FASTag login verified. Imported ${result.imported} payments.`, data: result }; } catch (e) { return err(e); }
}
export async function syncFastagAction(fd: FormData): Promise<FastagActionResult> {
  try { const c = await ctx("fastag.sync"); const accountId = String(fd.get("id") || fd.get("accountId") || "") || undefined; const p = fastagFiltersSchema.pick({ from: true, to: true }).parse(vals(fd, ["from", "to"])); await syncFastag(c, accountId, p); rv(); return { success: true, message: "FASTag sync queued." }; } catch (e) { return err(e); }
}
export async function checkFastagLowBalanceAction(): Promise<FastagActionResult> {
  try { const c = await ctx("fastag.sync"); const result = await runFastagLowBalanceCheck(c); rv(); return { success: true, message: `Checked ${result.checked} accounts. Low balance: ${result.lowBalance}.` }; } catch (e) { return err(e); }
}
export async function exportFastagReceiptAction(fd: FormData): Promise<FastagActionResult<{ csv: string; filename: string; count: number }>> {
  try { const c = await ctx("fastag.view"); const p = fastagFiltersSchema.pick({ accountId: true, from: true, to: true }).parse(vals(fd, ["accountId", "from", "to"])); const data = await exportFastagReceipt(c, p); return { success: true, message: `Downloaded ${data.count} FASTag activities.`, data }; } catch (e) { return err(e); }
}
