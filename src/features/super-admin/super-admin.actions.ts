"use server";

import { revalidatePath } from "next/cache";
import { requireSuperAdmin } from "@/lib/current-user";
import { uploadFile } from "@/features/files/files.service";
import {
  approveAgencySchema,
  assignPlanSchema,
  createAgencySchema,
  createSubscriptionPlanSchema,
  platformSettingsSchema,
  rejectAgencySchema,
  updateAgencyModulesSchema,
  updateAgencySchema,
  updateAgencyStatusSchema,
  updateSubscriptionPlanSchema
} from "./super-admin.schema";
import {
  approveAgency,
  assignAgencyPlan,
  createAgency,
  createSubscriptionPlan,
  deleteSubscriptionPlan,
  rejectAgency,
  toggleSubscriptionPlan,
  updateAgency,
  updateAgencyModules,
  updateAgencyStatus,
  updatePlatformSettings,
  updateSubscriptionPlan
} from "./super-admin.service";
import type { ActionResult } from "./super-admin.types";

function fieldErrors(error: unknown) {
  if (error && typeof error === "object" && "flatten" in error && typeof error.flatten === "function") {
    return error.flatten().fieldErrors as Record<string, string[]>;
  }
  return undefined;
}

function safeError<T = unknown>(error: unknown): ActionResult<T> {
  return { success: false, error: error instanceof Error ? error.message : "Something went wrong.", fieldErrors: fieldErrors(error) };
}

function values(formData: FormData, keys: string[]) {
  return Object.fromEntries(keys.map((key) => [key, formData.get(key) || undefined]));
}

function modules(formData: FormData, key = "modules") {
  return formData.getAll(key).map(String).filter(Boolean);
}

function bool(formData: FormData, key: string) {
  return formData.get(key) === "on" || formData.get(key) === "true";
}

function revalidateSuperAdmin() {
  revalidatePath("/super-admin/dashboard");
  revalidatePath("/super-admin/agencies");
  revalidatePath("/super-admin/agencies/pending");
  revalidatePath("/super-admin/subscription-plans");
  revalidatePath("/super-admin/module-controls");
  revalidatePath("/super-admin/payments");
  revalidatePath("/super-admin/reports");
  revalidatePath("/super-admin/settings");
  revalidatePath("/super-admin/audit-logs");
}

export async function createAgencyAction(formData: FormData): Promise<ActionResult<{ agencyId: string; email: string; password: string }>> {
  const user = await requireSuperAdmin();
  try {
    const parsed = createAgencySchema.parse({ ...values(formData, ["name", "slug", "ownerName", "ownerEmail", "ownerPhone", "logoUrl", "businessEmail", "businessPhone", "websiteUrl", "whatsappNumber", "gstNumber", "panNumber", "address", "city", "state", "country", "planId", "trialEndsAt", "planExpiresAt", "status"]), modules: modules(formData) });
    const logoFile = formData.get("logoFile");
    if (logoFile instanceof File && logoFile.size > 0) {
      const uploaded = await uploadFile(
        { userId: user.id, agencyId: null, userRole: "SUPER_ADMIN", roleId: user.roleId, agencyStatus: null, enabledModules: [] },
        { file: logoFile, fileType: "AGENCY_LOGO", visibility: "PUBLIC" }
      );
      parsed.logoUrl = uploaded.fileUrl;
    }
    const result = await createAgency(parsed, user.id);
    revalidateSuperAdmin();
    return { success: true, message: "Agency created.", data: { agencyId: result.agency.id, email: result.adminUser.email, password: result.generatedPassword } };
  } catch (error) {
    return safeError(error);
  }
}

export async function updateAgencyAction(formData: FormData): Promise<ActionResult> {
  const user = await requireSuperAdmin();
  try {
    const parsed = updateAgencySchema.parse(values(formData, ["id", "name", "slug", "ownerName", "ownerEmail", "ownerPhone", "logoUrl", "businessEmail", "businessPhone", "websiteUrl", "whatsappNumber", "gstNumber", "panNumber", "address", "city", "state", "country", "trialEndsAt", "planExpiresAt"]));
    await updateAgency(parsed.id, parsed, user.id);
    revalidateSuperAdmin();
    return { success: true, message: "Agency updated." };
  } catch (error) {
    return safeError(error);
  }
}

export async function approveAgencyAction(formData: FormData): Promise<ActionResult> {
  const user = await requireSuperAdmin();
  try {
    const parsed = approveAgencySchema.parse({ id: formData.get("id"), planId: formData.get("planId") || undefined, modules: modules(formData) });
    const result = await approveAgency(parsed.id, { planId: parsed.planId, modules: parsed.modules }, user.id);
    revalidateSuperAdmin();
    return {
      success: true,
      message:
        result.emailResult.status === "sent"
          ? "Agency approved and confirmation email sent."
          : `Agency approved. Confirmation email ${result.emailResult.status === "skipped" ? "skipped" : "failed"}: ${
              result.emailResult.status === "skipped" ? result.emailResult.reason : result.emailResult.error
            }`
    };
  } catch (error) {
    return safeError(error);
  }
}

export async function rejectAgencyAction(formData: FormData): Promise<ActionResult> {
  const user = await requireSuperAdmin();
  try {
    const parsed = rejectAgencySchema.parse({ id: formData.get("id"), reason: formData.get("reason") });
    await rejectAgency(parsed.id, parsed.reason, user.id);
    revalidateSuperAdmin();
    return { success: true, message: "Agency rejected." };
  } catch (error) {
    return safeError(error);
  }
}

export async function suspendAgencyAction(formData: FormData): Promise<ActionResult> {
  return statusAction(formData, "SUSPENDED");
}

export async function reactivateAgencyAction(formData: FormData): Promise<ActionResult> {
  return statusAction(formData, "ACTIVE");
}

export async function deactivateAgencyAction(formData: FormData): Promise<ActionResult> {
  return statusAction(formData, "INACTIVE");
}

async function statusAction(formData: FormData, status: "ACTIVE" | "INACTIVE" | "SUSPENDED"): Promise<ActionResult> {
  const user = await requireSuperAdmin();
  try {
    const parsed = updateAgencyStatusSchema.parse({ id: formData.get("id"), status, reason: formData.get("reason") || undefined });
    await updateAgencyStatus(parsed.id, parsed.status, user.id, parsed.reason);
    revalidateSuperAdmin();
    return { success: true, message: `Agency marked ${status.toLowerCase()}.` };
  } catch (error) {
    return safeError(error);
  }
}

export async function assignAgencyPlanAction(formData: FormData): Promise<ActionResult> {
  const user = await requireSuperAdmin();
  try {
    const parsed = assignPlanSchema.parse(values(formData, ["agencyId", "planId", "status", "trialEndsAt", "expiresAt"]));
    await assignAgencyPlan(parsed.agencyId, parsed, user.id);
    revalidateSuperAdmin();
    return { success: true, message: "Plan assigned." };
  } catch (error) {
    return safeError(error);
  }
}

export async function updateAgencyModulesAction(formData: FormData): Promise<ActionResult> {
  const user = await requireSuperAdmin();
  try {
    const parsed = updateAgencyModulesSchema.parse({ agencyId: formData.get("agencyId"), modules: modules(formData) });
    await updateAgencyModules(parsed.agencyId, parsed.modules, user.id);
    revalidateSuperAdmin();
    return { success: true, message: "Module access updated." };
  } catch (error) {
    return safeError(error);
  }
}

export async function createSubscriptionPlanAction(formData: FormData): Promise<ActionResult> {
  const user = await requireSuperAdmin();
  try {
    const parsed = createSubscriptionPlanSchema.parse({ ...values(formData, ["name", "description", "priceMonthly", "priceYearly", "maxUsers", "maxDrivers", "maxVehicles", "maxPackages"]), modules: modules(formData), isActive: bool(formData, "isActive") });
    await createSubscriptionPlan(parsed, user.id);
    revalidateSuperAdmin();
    return { success: true, message: "Plan created." };
  } catch (error) {
    return safeError(error);
  }
}

export async function updateSubscriptionPlanAction(formData: FormData): Promise<ActionResult> {
  const user = await requireSuperAdmin();
  try {
    const parsed = updateSubscriptionPlanSchema.parse({ ...values(formData, ["id", "name", "description", "priceMonthly", "priceYearly", "maxUsers", "maxDrivers", "maxVehicles", "maxPackages"]), modules: modules(formData), isActive: bool(formData, "isActive") });
    await updateSubscriptionPlan(parsed.id, parsed, user.id);
    revalidateSuperAdmin();
    return { success: true, message: "Plan updated." };
  } catch (error) {
    return safeError(error);
  }
}

export async function toggleSubscriptionPlanAction(formData: FormData): Promise<ActionResult> {
  const user = await requireSuperAdmin();
  try {
    const id = String(formData.get("id") || "");
    await toggleSubscriptionPlan(id, user.id);
    revalidateSuperAdmin();
    return { success: true, message: "Plan status updated." };
  } catch (error) {
    return safeError(error);
  }
}

export async function deleteSubscriptionPlanAction(formData: FormData): Promise<ActionResult> {
  const user = await requireSuperAdmin();
  try {
    const id = String(formData.get("id") || "");
    await deleteSubscriptionPlan(id, user.id);
    revalidateSuperAdmin();
    return { success: true, message: "Plan deleted." };
  } catch (error) {
    return safeError(error);
  }
}

export async function updatePlatformSettingsAction(formData: FormData): Promise<ActionResult> {
  const user = await requireSuperAdmin();
  try {
    const parsed = platformSettingsSchema.parse({
      platformName: formData.get("platformName"),
      logoUrl: formData.get("logoUrl") || "",
      supportEmail: formData.get("supportEmail"),
      defaultTrialDays: formData.get("defaultTrialDays"),
      defaultEnabledModules: modules(formData, "defaultEnabledModules"),
      maintenanceMode: bool(formData, "maintenanceMode"),
      showBlogsPage: bool(formData, "showBlogsPage"),
      showGalleryPage: bool(formData, "showGalleryPage"),
      notificationSettings: {
        agencyApprovals: bool(formData, "agencyApprovals"),
        subscriptionExpiry: bool(formData, "subscriptionExpiry"),
        paymentAlerts: bool(formData, "paymentAlerts")
      }
    });
    await updatePlatformSettings(parsed, user.id);
    revalidateSuperAdmin();
    return { success: true, message: "Settings updated." };
  } catch (error) {
    return safeError(error);
  }
}
