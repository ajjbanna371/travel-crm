import { PageHeader } from "@/components/layout/page-header";
import { requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";
import { getUserPermissionKeys } from "@/features/permissions/permissions.service";
import { LeadKanbanBoard } from "@/features/leads/components/lead-kanban-board";
import { listLeads } from "@/features/leads/leads.service";

export default async function LeadKanbanPage() {
  const tenant = await requireTenant();
  await requirePermission("lead.view");
  const context = { agencyId: tenant.agencyId, userId: tenant.userId, userRole: tenant.userRole, permissions: await getUserPermissionKeys(tenant.userId) };
  const result = await listLeads(context, { page: 1, pageSize: 500 });
  return <div className="space-y-6"><PageHeader eyebrow="Pipeline" title="Lead Kanban" description="Status pipeline board for travel inquiries. Drag-and-drop can be added later without changing the service layer." /><LeadKanbanBoard leads={result.rows} /></div>;
}
