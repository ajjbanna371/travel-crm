import { db } from "@/db";
import { agencyModules, type ModuleKey } from "@/db/schema";
import { and, eq } from "drizzle-orm";

export async function listAgencyModules(agencyId: string) {
  return db.select().from(agencyModules).where(eq(agencyModules.agencyId, agencyId));
}

export async function setAgencyModuleAccess(agencyId: string, moduleKey: ModuleKey, isEnabled: boolean) {
  return db
    .insert(agencyModules)
    .values({ agencyId, moduleKey, isEnabled })
    .onConflictDoUpdate({
      target: [agencyModules.agencyId, agencyModules.moduleKey],
      set: { isEnabled, updatedAt: new Date() }
    });
}

export async function isAgencyModuleEnabled(agencyId: string, moduleKey: ModuleKey) {
  const [module] = await db
    .select({ id: agencyModules.id })
    .from(agencyModules)
    .where(and(eq(agencyModules.agencyId, agencyId), eq(agencyModules.moduleKey, moduleKey), eq(agencyModules.isEnabled, true)))
    .limit(1);

  return Boolean(module);
}
