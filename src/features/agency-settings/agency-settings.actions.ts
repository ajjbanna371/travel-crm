"use server";

import { revalidatePath } from "next/cache";
import { uploadFile } from "@/features/files/files.service";
import { requireTenant } from "@/lib/tenant";
import { getAgencyById, updateAgency } from "@/features/super-admin/super-admin.service";
import { agencySettingsSchema } from "./agency-settings.schema";

export type AgencySettingsActionResult = {
  success: boolean;
  message?: string;
  error?: string;
  fieldErrors?: Record<string, string[]>;
};

function safeError(error: unknown): AgencySettingsActionResult {
  if (error && typeof error === "object" && "flatten" in error && typeof error.flatten === "function") {
    return { success: false, error: "Validation failed.", fieldErrors: (error.flatten() as { fieldErrors: Record<string, string[]> }).fieldErrors };
  }
  return { success: false, error: error instanceof Error ? error.message : "Something went wrong." };
}

export async function updateAgencySettingsAction(_prevState: AgencySettingsActionResult, formData: FormData): Promise<AgencySettingsActionResult> {
  try {
    const tenant = await requireTenant();
    if (tenant.userRole === "STAFF") throw new Error("Only the agency owner can update agency details.");
    const current = await getAgencyById(tenant.agencyId);
    if (!current) throw new Error("Agency not found.");

    const parsed = agencySettingsSchema.parse({
      name: formData.get("name"),
      ownerName: formData.get("ownerName"),
      ownerEmail: formData.get("ownerEmail"),
      ownerPhone: formData.get("ownerPhone"),
      businessEmail: formData.get("businessEmail"),
      businessPhone: formData.get("businessPhone"),
      websiteUrl: formData.get("websiteUrl"),
      whatsappNumber: formData.get("whatsappNumber"),
      gstNumber: formData.get("gstNumber"),
      panNumber: formData.get("panNumber"),
      address: formData.get("address"),
      city: formData.get("city"),
      state: formData.get("state"),
      country: formData.get("country")
    });

    const logoFile = formData.get("logoFile");
    let logoUrl = current.agency.logoUrl || null;
    if (logoFile instanceof File && logoFile.size > 0) {
      const uploaded = await uploadFile(
        { agencyId: tenant.agencyId, userId: tenant.userId, userRole: tenant.userRole, roleId: tenant.roleId, agencyStatus: tenant.agencyStatus, enabledModules: tenant.enabledModules },
        { file: logoFile, fileType: "AGENCY_LOGO", visibility: "PUBLIC" }
      );
      logoUrl = uploaded.fileUrl;
    }
    if (!logoUrl) {
      return { success: false, error: "Validation failed.", fieldErrors: { logoFile: ["Agency logo is required."] } };
    }

    await updateAgency(
      tenant.agencyId,
      {
        id: tenant.agencyId,
        name: parsed.name,
        slug: current.agency.slug,
        ownerName: parsed.ownerName,
        ownerEmail: parsed.ownerEmail,
        ownerPhone: parsed.ownerPhone,
        logoUrl: logoUrl ?? undefined,
        businessEmail: parsed.businessEmail,
        businessPhone: parsed.businessPhone,
        websiteUrl: parsed.websiteUrl,
        whatsappNumber: parsed.whatsappNumber,
        gstNumber: parsed.gstNumber,
        panNumber: parsed.panNumber,
        address: parsed.address,
        city: parsed.city,
        state: parsed.state,
        country: parsed.country
      },
      tenant.userId
    );

    revalidatePath("/agency/settings");
    revalidatePath("/agency/dashboard");
    return { success: true, message: "Agency details saved." };
  } catch (error) {
    return safeError(error);
  }
}
