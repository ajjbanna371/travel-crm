import type { users } from "@/db/schema";
export type UserRole = typeof users.$inferSelect.userRole;
export type StaffContext = { agencyId: string; userId: string; userRole: UserRole; permissions: string[] };
export type StaffActionResult<T = unknown> = { success: true; data?: T; message?: string } | { success: false; error: string; fieldErrors?: Record<string, string[]> };
