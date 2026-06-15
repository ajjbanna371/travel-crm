import type { users } from "@/db/schema";
export type VehicleContext = { agencyId: string; userId: string; userRole: typeof users.$inferSelect.userRole; permissions: string[] };
export type VehicleActionResult<T = unknown> = { success: true; data?: T; message?: string } | { success: false; error: string; fieldErrors?: Record<string, string[]> };
