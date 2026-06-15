"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getTenantContext } from "@/lib/tenant";
import { uploadFile } from "@/features/files/files.service";
import { uploadFileSchema } from "@/features/files/files.schema";
import { FILE_PERMISSION_MAP } from "@/features/files/files.constants";
import { requirePermission } from "@/lib/permissions";
import { respondToAssignment } from "./driver-panel.service";

const assignmentResponseSchema = z.object({
  bookingId: z.string().uuid(),
  response: z.enum(["ACCEPTED", "REJECTED"]),
  notes: z.preprocess((value) => value === "" ? undefined : value, z.string().trim().max(500).optional())
});

async function driverContext() {
  const tenant = await getTenantContext();
  if (!tenant || tenant.userRole !== "DRIVER" || !tenant.agencyId) throw new Error("Driver only.");
  return { ...tenant, userRole: "DRIVER" as const };
}

export async function uploadExpenseProofAction(formData: FormData) {
  const tenant = await driverContext();
  const parsed = uploadFileSchema.parse({
    fileType: "EXPENSE_PROOF",
    relatedEntityType: formData.get("relatedEntityType") || "Expense",
    relatedEntityId: formData.get("relatedEntityId") || undefined,
    visibility: "PRIVATE"
  });
  if (tenant.userRole !== "DRIVER") await requirePermission(FILE_PERMISSION_MAP.EXPENSE_PROOF);
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) throw new Error("Select a file.");
  const row = await uploadFile(tenant, { file, ...parsed });
  revalidatePath("/driver/dashboard");
  return { success: true, data: { id: row.id } };
}

export async function respondToAssignmentAction(formData: FormData) {
  try {
    const tenant = await driverContext();
    const parsed = assignmentResponseSchema.parse({
      bookingId: formData.get("bookingId"),
      response: formData.get("response"),
      notes: formData.get("notes") || undefined
    });
    const result = await respondToAssignment(tenant, parsed.bookingId, parsed.response, parsed.notes);
    revalidatePath("/driver/dashboard");
    revalidatePath("/agency/bookings");
    revalidatePath(`/agency/bookings/${result.bookingId}`);
    return { success: true, message: parsed.response === "ACCEPTED" ? "Booking accepted." : "Booking rejected." };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : "Something went wrong." };
  }
}
