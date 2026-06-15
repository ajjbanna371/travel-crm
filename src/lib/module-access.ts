import { and, eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { agencyModules, type ModuleKey } from "@/db/schema";
import { getCurrentUser } from "@/lib/current-user";
import { requireTenant } from "@/lib/tenant";

export async function getEnabledModules(agencyId: string): Promise<ModuleKey[]> {
  const rows = await db
    .select({ moduleKey: agencyModules.moduleKey })
    .from(agencyModules)
    .where(and(eq(agencyModules.agencyId, agencyId), eq(agencyModules.isEnabled, true)));

  return rows.map((row) => row.moduleKey);
}

export async function hasModuleAccess(agencyId: string, moduleKey: ModuleKey) {
  const [module] = await db
    .select({ id: agencyModules.id })
    .from(agencyModules)
    .where(and(eq(agencyModules.agencyId, agencyId), eq(agencyModules.moduleKey, moduleKey), eq(agencyModules.isEnabled, true)))
    .limit(1);

  return Boolean(module);
}

export async function requireModuleAccess(moduleKey: ModuleKey) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.userRole === "SUPER_ADMIN") return { user, moduleKey, bypassed: true as const };

  const tenant = await requireTenant();
  const allowed = await hasModuleAccess(tenant.agencyId, moduleKey);
  if (!allowed) {
    throw new Error(`Module access denied: ${moduleKey}`);
  }

  return { user, tenant, moduleKey, bypassed: false as const };
}
