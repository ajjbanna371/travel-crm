import Link from "next/link";
import { AuditActionBadge } from "./audit-action-badge";
import { AuditDiffViewer } from "./audit-diff-viewer";
import { AuditEntityBadge } from "./audit-entity-badge";
import { AuditSeverityBadge } from "./audit-severity-badge";

export function AuditLogDetail({
  audit,
  detailLink
}: {
  audit: {
    id: string;
    createdAt: Date;
    userName?: string | null;
    agencyName?: string | null;
    action: string;
    entityType: string;
    entityId: string | null;
    severity: string;
    module: string;
    description: string | null;
    ipAddress: string | null;
    userAgent: string | null;
    oldValues: Record<string, unknown> | null;
    newValues: Record<string, unknown> | null;
    metadata: Record<string, unknown> | null;
  };
  detailLink?: string;
}) {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Info label="User" value={audit.userName ?? "System"} />
        <Info label="Agency" value={audit.agencyName ?? "Platform"} />
        <Info label="Module" value={audit.module} />
        <Info label="Created" value={audit.createdAt.toLocaleString()} />
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <div><p className="mb-1 text-xs uppercase text-muted-foreground">Action</p><AuditActionBadge action={audit.action} /></div>
        <div><p className="mb-1 text-xs uppercase text-muted-foreground">Entity</p><AuditEntityBadge entityType={audit.entityType} /></div>
        <div><p className="mb-1 text-xs uppercase text-muted-foreground">Severity</p><AuditSeverityBadge severity={audit.severity} /></div>
        <Info label="Entity ID" value={audit.entityId ?? "—"} />
      </div>

      {audit.description ? <p className="rounded-lg border bg-card p-4 text-sm">{audit.description}</p> : null}

      <div className="grid gap-4 md:grid-cols-2">
        <section className="rounded-lg border bg-card p-4">
          <h3 className="mb-2 text-sm font-semibold">Request</h3>
          <p className="text-sm text-muted-foreground">IP: {audit.ipAddress ?? "—"}</p>
          <p className="mt-1 text-sm text-muted-foreground">User agent: {audit.userAgent ?? "—"}</p>
        </section>
        <section className="rounded-lg border bg-card p-4">
          <h3 className="mb-2 text-sm font-semibold">Metadata</h3>
          <pre className="overflow-auto text-xs text-muted-foreground">{JSON.stringify(audit.metadata ?? {}, null, 2)}</pre>
        </section>
      </div>

      <AuditDiffViewer oldValues={audit.oldValues} newValues={audit.newValues} />
      {detailLink ? (
        <Link href={detailLink} className="text-sm text-primary hover:underline">
          Related record
        </Link>
      ) : null}
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border bg-card p-4">
      <p className="mb-1 text-xs uppercase text-muted-foreground">{label}</p>
      <p className="text-sm font-medium">{value}</p>
    </div>
  );
}
