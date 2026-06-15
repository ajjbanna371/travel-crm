import type { users } from "@/db/schema";

export type FastagContext = {
  agencyId: string;
  userId: string;
  userRole: typeof users.$inferSelect.userRole;
  permissions: string[];
};

export type FastagActionResult<T = unknown> = {
  success: boolean;
  message?: string;
  error?: string;
  data?: T;
  fieldErrors?: Record<string, string[] | undefined>;
};

export type FastagFilters = {
  search?: string;
  active?: string;
  accountId?: string;
  from?: string;
  to?: string;
};
