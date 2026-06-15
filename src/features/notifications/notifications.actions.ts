"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";
import { getUserPermissionKeys } from "@/features/permissions/permissions.service";
import { markAllNotificationsRead, markNotificationRead } from "./notifications.service";

const notificationIdSchema = z.object({ notificationId: z.string().uuid() });

async function context() {
  const tenant = await requireTenant();
  await requirePermission("notification.view");
  return { agencyId: tenant.agencyId, userId: tenant.userId, userRole: tenant.userRole, permissions: await getUserPermissionKeys(tenant.userId) };
}

function revalidate() {
  revalidatePath("/agency/notifications");
  revalidatePath("/agency/dashboard");
}

export async function markNotificationReadAction(formData: FormData) {
  try {
    const ctx = await context();
    const parsed = notificationIdSchema.parse({ notificationId: formData.get("notificationId") });
    await markNotificationRead(ctx, parsed.notificationId);
    revalidate();
    return { success: true, message: "Notification marked as read." };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : "Something went wrong." };
  }
}

export async function markAllNotificationsReadAction() {
  try {
    const ctx = await context();
    const result = await markAllNotificationsRead(ctx);
    revalidate();
    return { success: true, message: result.updated ? "All notifications marked as read." : "No unread notifications found." };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : "Something went wrong." };
  }
}
