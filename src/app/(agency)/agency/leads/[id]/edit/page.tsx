import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";
import { getUserPermissionKeys } from "@/features/permissions/permissions.service";
import { LeadForm } from "@/features/leads/components/lead-form";
import { getLeadById, getStaffOptions } from "@/features/leads/leads.service";

export default async function EditLeadPage({ params }: { params: Promise<{ id: string }> }) {
  const tenant = await requireTenant();
  await requirePermission("lead.update");
  const { id } = await params;
  const context = { agencyId: tenant.agencyId, userId: tenant.userId, userRole: tenant.userRole, permissions: await getUserPermissionKeys(tenant.userId) };
  const [lead, staff] = await Promise.all([getLeadById(context, id), getStaffOptions(context)]);
  if (!lead) notFound();
  return <div className="space-y-6"><PageHeader eyebrow="Leads" title="Edit Lead" description="Update travel requirement, assignment, status, and follow-up date." /><LeadForm lead={lead.lead} staff={staff} /></div>;
}
