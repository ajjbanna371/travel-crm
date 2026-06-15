import type { users } from "@/db/schema";
export type DriverContext = { agencyId: string; userId: string; userRole: typeof users.$inferSelect.userRole; permissions: string[] };
export type DriverActionResult<T = unknown> = { success: true; data?: T; message?: string } | { success: false; error: string; fieldErrors?: Record<string, string[]> };
