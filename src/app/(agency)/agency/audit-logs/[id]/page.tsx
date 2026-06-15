import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { AuditLogDetail } from "@/features/audit/components/audit-log-detail";
import { auditDetailSchema } from "@/features/audit/audit.schema";
import { getAgencyAuditLogById } from "@/features/audit/audit.service";
import { requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";

export default async function AgencyAuditLogDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const tenant = await requireTenant();
  await requirePermission("audit.view");
  const { id } = auditDetailSchema.parse(await params);
  const audit = await getAgencyAuditLogById(tenant, id);
  if (!audit) notFound();

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Agency compliance" title="Audit Log" description="Detailed change history and metadata." />
      <AuditLogDetail audit={audit} detailLink={audit.entityId ? `/agency/${audit.entityType.toLowerCase()}s/${audit.entityId}` : undefined} />
    </div>
  );
}
