import { DashboardShell } from "@/components/layout/dashboard-shell";
import { AgencyBlockedState } from "@/components/layout/agency-blocked-state";
import { AgencyStatusError } from "@/lib/agency-status";
import { requireRole } from "@/lib/route-guards";
import { requireTenant } from "@/lib/tenant";
import { getUserPermissionKeys } from "@/features/permissions/permissions.service";

export default async function AgencyLayout({ children }: { children: React.ReactNode }) {
  let tenant;
  try {
    await requireRole(["AGENCY_ADMIN", "STAFF"]);
    tenant = await requireTenant();
  } catch (error) {
    if (error instanceof AgencyStatusError) {
      return <AgencyBlockedState status={error.status} message={error.message} />;
    }
    throw error;
  }

  const permissionKeys = await getUserPermissionKeys(tenant.userId);
  return <DashboardShell variant="agency" permissionKeys={permissionKeys}>{children}</DashboardShell>;
}
