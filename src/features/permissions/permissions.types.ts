import type { InferSelectModel } from "drizzle-orm";
import type { permissions } from "@/db/schema";

export type Permission = InferSelectModel<typeof permissions>;
export type PermissionGroup = {
  module: string;
  permissions: Permission[];
};
