import { PageHeader } from "@/components/layout/page-header";
import { requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";
import { getUserPermissionKeys } from "@/features/permissions/permissions.service";
import { LeadForm } from "@/features/leads/components/lead-form";
import { getStaffOptions } from "@/features/leads/leads.service";

export default async function CreateLeadPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const tenant = await requireTenant();
  await requirePermission("lead.create");
  const params = await searchParams;
  const context = { agencyId: tenant.agencyId, userId: tenant.userId, userRole: tenant.userRole, permissions: await getUserPermissionKeys(tenant.userId) };
  const staff = await getStaffOptions(context);
  return <div className="space-y-6"><PageHeader eyebrow="Leads" title="Create Lead" description="Add a travel inquiry and schedule ownership or follow-up." /><LeadForm staff={staff} defaultSource={params.source === "WEBSITE" ? "WEBSITE" : "OTHER"} /></div>;
}
