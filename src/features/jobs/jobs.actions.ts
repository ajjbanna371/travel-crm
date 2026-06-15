"use server";

import { revalidatePath } from "next/cache";
import { getTenantContext } from "@/lib/tenant";
import { getQueueMetricsList, retryFailedJob, triggerCronJob } from "@/features/jobs/jobs.service";

async function requireJobContext() {
  const context = await getTenantContext();
  if (!context) throw new Error("Authentication required.");
  return context;
}

export async function retryJobAction(formData: FormData) {
  const context = await requireJobContext();
  await retryFailedJob(context, { jobLogId: String(formData.get("jobLogId") ?? "") });
  revalidatePath("/super-admin/jobs");
  revalidatePath("/super-admin/jobs/failed");
  revalidatePath("/agency/settings/jobs");
}

export async function getQueueMetricsAction() {
  const context = await requireJobContext();
  if (context.userRole !== "SUPER_ADMIN") throw new Error("Super Admin required.");
  return getQueueMetricsList();
}

export async function triggerManualJobAction(formData: FormData) {
  const context = await requireJobContext();
  if (context.userRole !== "SUPER_ADMIN") throw new Error("Super Admin required.");
  await triggerCronJob(String(formData.get("jobName") ?? ""));
  revalidatePath("/super-admin/jobs");
}
