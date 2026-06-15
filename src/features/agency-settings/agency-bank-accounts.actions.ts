"use server";

import { revalidatePath } from "next/cache";
import { and, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { agencyBankAccounts } from "@/db/schema";
import { requireTenant } from "@/lib/tenant";
import { agencyBankAccountSchema } from "./agency-bank-accounts.schema";

export type AgencyBankAccountActionResult = {
  success: boolean;
  message?: string;
  error?: string;
  fieldErrors?: Record<string, string[]>;
};

function safeError(error: unknown): AgencyBankAccountActionResult {
  if (error && typeof error === "object" && "flatten" in error && typeof error.flatten === "function") {
    return { success: false, error: "Validation failed.", fieldErrors: (error.flatten() as { fieldErrors: Record<string, string[]> }).fieldErrors };
  }
  return { success: false, error: error instanceof Error ? error.message : "Something went wrong." };
}

async function requireAgencyOwner() {
  const tenant = await requireTenant();
  if (tenant.userRole !== "AGENCY_ADMIN") throw new Error("Only the agency owner can manage bank accounts.");
  return tenant;
}

export async function createAgencyBankAccountAction(formData: FormData): Promise<AgencyBankAccountActionResult> {
  try {
    const tenant = await requireAgencyOwner();
    const parsed = agencyBankAccountSchema.parse({
      bankName: formData.get("bankName"),
      accountNumber: formData.get("accountNumber"),
      ifscCode: formData.get("ifscCode"),
      branchLocation: formData.get("branchLocation")
    });

    await db.insert(agencyBankAccounts).values({
      agencyId: tenant.agencyId,
      bankName: parsed.bankName,
      accountNumber: parsed.accountNumber,
      ifscCode: parsed.ifscCode,
      branchLocation: parsed.branchLocation
    });

    revalidatePath("/agency/settings");
    return { success: true, message: "Bank account added." };
  } catch (error) {
    return safeError(error);
  }
}

export async function updateAgencyBankAccountAction(formData: FormData): Promise<AgencyBankAccountActionResult> {
  try {
    const tenant = await requireAgencyOwner();
    const parsed = agencyBankAccountSchema.parse({
      id: formData.get("id"),
      bankName: formData.get("bankName"),
      accountNumber: formData.get("accountNumber"),
      ifscCode: formData.get("ifscCode"),
      branchLocation: formData.get("branchLocation")
    });

    if (!parsed.id) throw new Error("Bank account is required.");

    const [existing] = await db
      .select({ id: agencyBankAccounts.id })
      .from(agencyBankAccounts)
      .where(and(eq(agencyBankAccounts.id, parsed.id), eq(agencyBankAccounts.agencyId, tenant.agencyId), isNull(agencyBankAccounts.deletedAt)))
      .limit(1);
    if (!existing) throw new Error("Bank account not found.");

    await db
      .update(agencyBankAccounts)
      .set({
        bankName: parsed.bankName,
        accountNumber: parsed.accountNumber,
        ifscCode: parsed.ifscCode,
        branchLocation: parsed.branchLocation,
        updatedAt: new Date()
      })
      .where(eq(agencyBankAccounts.id, parsed.id));

    revalidatePath("/agency/settings");
    return { success: true, message: "Bank account updated." };
  } catch (error) {
    return safeError(error);
  }
}

export async function deleteAgencyBankAccountAction(formData: FormData): Promise<AgencyBankAccountActionResult> {
  try {
    const tenant = await requireAgencyOwner();
    const id = String(formData.get("id") || "");
    if (!id) throw new Error("Bank account is required.");

    const [existing] = await db
      .select({ id: agencyBankAccounts.id })
      .from(agencyBankAccounts)
      .where(and(eq(agencyBankAccounts.id, id), eq(agencyBankAccounts.agencyId, tenant.agencyId), isNull(agencyBankAccounts.deletedAt)))
      .limit(1);
    if (!existing) throw new Error("Bank account not found.");

    await db.update(agencyBankAccounts).set({ deletedAt: new Date(), updatedAt: new Date() }).where(eq(agencyBankAccounts.id, id));

    revalidatePath("/agency/settings");
    return { success: true, message: "Bank account removed." };
  } catch (error) {
    return safeError(error);
  }
}
