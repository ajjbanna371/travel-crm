import type { blogs, users } from "@/db/schema";

export type Blog = typeof blogs.$inferSelect;
export type BlogContext = {
  agencyId: string;
  userId: string;
  userRole: typeof users.$inferSelect.userRole;
  permissions: string[];
};

export type BlogActionResult<T = unknown> = {
  success: boolean;
  message?: string;
  error?: string;
  data?: T;
  fieldErrors?: Record<string, string[] | undefined>;
};

