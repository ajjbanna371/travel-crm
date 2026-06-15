import Link from "next/link";
import { AuditActionBadge } from "./audit-action-badge";
import { AuditSeverityBadge } from "./audit-severity-badge";
import type { AuditLogRow } from "../audit.types";

export function SecurityEventTable({ rows, detailPrefix }: { rows: Array<AuditLogRow & { userName?: string | null }>; detailPrefix: string }) {
  return (
    <div className="overflow-hidden rounded-xl border bg-card">
      <table className="min-w-full divide-y">
        <thead className="bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
          <tr>
            <th className="px-4 py-3">Date</th>
            <th className="px-4 py-3">Severity</th>
            <th className="px-4 py-3">Action</th>
            <th className="px-4 py-3">User</th>
            <th className="px-4 py-3">Link</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {rows.map((row) => (
            <tr key={row.id}>
              <td className="px-4 py-3 text-sm">{row.createdAt.toLocaleString()}</td>
              <td className="px-4 py-3"><AuditSeverityBadge severity={row.severity} /></td>
              <td className="px-4 py-3"><AuditActionBadge action={row.action} /></td>
              <td className="px-4 py-3 text-sm">{row.userName ?? "System"}</td>
              <td className="px-4 py-3 text-sm"><Link href={`${detailPrefix}/${row.id}`} className="text-primary hover:underline">View</Link></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
