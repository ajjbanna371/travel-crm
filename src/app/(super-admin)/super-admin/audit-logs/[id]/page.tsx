import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { AuditLogDetail } from "@/features/audit/components/audit-log-detail";
import { auditDetailSchema } from "@/features/audit/audit.schema";
import { getPlatformAuditLogById } from "@/features/audit/audit.service";
import { requireRole } from "@/lib/route-guards";

export default async function SuperAdminAuditLogDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requireRole(["SUPER_ADMIN"]);
  const { id } = auditDetailSchema.parse(await params);
  const audit = await getPlatformAuditLogById(id);
  if (!audit) notFound();

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Platform compliance" title="Audit Log" description="Detailed change history across all agencies." />
      <AuditLogDetail audit={audit} detailLink={audit.entityId ? `/super-admin/${audit.entityType.toLowerCase()}s/${audit.entityId}` : undefined} />
    </div>
  );
}
