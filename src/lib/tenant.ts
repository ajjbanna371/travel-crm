import { and, eq } from "drizzle-orm";
import type { AnyColumn } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { agencyModules } from "@/db/schema";
import { assertAgencyIsActive } from "@/lib/agency-status";
import { getCurrentUser } from "@/lib/current-user";
import type { AuthRole } from "@/features/auth/auth.types";
import type { ModuleKey } from "@/db/schema";

export type TenantContext = {
  userId: string;
  agencyId: string;
  userRole: Extract<AuthRole, "AGENCY_ADMIN" | "STAFF" | "DRIVER">;
  roleId: string | null;
  agencyStatus: "ACTIVE";
  enabledModules: ModuleKey[];
};

export type SuperAdminTenantContext = {
  userId: string;
  agencyId: null;
  userRole: "SUPER_ADMIN";
  roleId: string | null;
  agencyStatus: null;
  enabledModules: ModuleKey[];
};

export type AnyTenantContext = TenantContext | SuperAdminTenantContext;

export async function getTenantContext(): Promise<AnyTenantContext | null> {
  const user = await getCurrentUser();
  if (!user) return null;

  if (user.userRole === "SUPER_ADMIN") {
    return {
      userId: user.id,
      agencyId: null,
      userRole: "SUPER_ADMIN",
      roleId: user.roleId,
      agencyStatus: null,
      enabledModules: []
    };
  }

  if (!user.agencyId || !user.agency) return null;
  if (user.userRole !== "AGENCY_ADMIN" && user.userRole !== "STAFF" && user.userRole !== "DRIVER") return null;
  assertAgencyIsActive(user.agency);

  const enabledModules = await db
    .select({ moduleKey: agencyModules.moduleKey })
    .from(agencyModules)
    .where(and(eq(agencyModules.agencyId, user.agencyId), eq(agencyModules.isEnabled, true)));

  return {
    userId: user.id,
    agencyId: user.agencyId,
    userRole: user.userRole,
    roleId: user.roleId,
    agencyStatus: "ACTIVE",
    enabledModules: enabledModules.map((module) => module.moduleKey)
  };
}

export async function requireTenant(): Promise<TenantContext> {
  const tenant = await getTenantContext();
  if (!tenant) redirect("/login");
  if (tenant.userRole === "SUPER_ADMIN") redirect("/super-admin/dashboard");
  if (tenant.userRole === "DRIVER") redirect("/driver/dashboard");
  return tenant;
}

export function withAgencyId(agencyId: string) {
  return { agencyId };
}

export function tenantWhere(tableAgencyId: AnyColumn, agencyId: string) {
  return eq(tableAgencyId, agencyId);
}

export function requireSameAgency(recordAgencyId: string | null | undefined, tenantAgencyId: string) {
  if (!recordAgencyId || recordAgencyId !== tenantAgencyId) {
    throw new Error("Tenant access denied.");
  }
}

export function assertTenantAccess(recordAgencyId: string | null | undefined, tenantAgencyId: string) {
  return requireSameAgency(recordAgencyId, tenantAgencyId);
}
