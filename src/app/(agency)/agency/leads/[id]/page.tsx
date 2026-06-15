import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";
import { getUserPermissionKeys } from "@/features/permissions/permissions.service";
import { LeadFollowupCard } from "@/features/leads/components/lead-followup-card";
import { LeadProfileCard } from "@/features/leads/components/lead-profile-card";
import { LeadQuickActions } from "@/features/leads/components/lead-quick-actions";
import { LeadTimeline } from "@/features/leads/components/lead-timeline";
import { getLeadById, getLeadFollowUps, getLeadTimeline, getPackageOptions, getStaffOptions } from "@/features/leads/leads.service";

export default async function LeadDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const tenant = await requireTenant();
  await requirePermission("lead.view");
  const { id } = await params;
  const context = { agencyId: tenant.agencyId, userId: tenant.userId, userRole: tenant.userRole, permissions: await getUserPermissionKeys(tenant.userId) };
  const lead = await getLeadById(context, id);
  if (!lead) notFound();
  const [timeline, followUps, staff, packages] = await Promise.all([getLeadTimeline(context, id), getLeadFollowUps(context, id), getStaffOptions(context), getPackageOptions(context)]);
  return <div className="space-y-6"><PageHeader eyebrow="Lead Detail" title={lead.lead.name} description="Profile, follow-ups, assignment, conversion, notes, and timeline." /><LeadQuickActions lead={lead.lead} staff={staff} packages={packages} /><div className="grid gap-4 xl:grid-cols-[0.85fr_1.15fr]"><LeadProfileCard lead={lead.lead} assignedStaffName={lead.assignedStaffName} /><LeadFollowupCard leadId={id} followUps={followUps} /></div><LeadTimeline events={timeline} /><div className="rounded-2xl border border-dashed p-4 text-sm text-muted-foreground">Related records foundation: converted customer and booking links will appear after conversion.</div></div>;
}
