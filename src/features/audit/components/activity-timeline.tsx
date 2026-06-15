import { StatusBadge } from "@/components/ui/badge";
import type { ActivityLogRow } from "../audit.types";

export function ActivityTimeline({ rows }: { rows: Array<ActivityLogRow & { userName?: string | null }> }) {
  return (
    <div className="space-y-3">
      {rows.map((row) => (
        <div key={row.id} className="rounded-lg border bg-card p-4">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge tone="info">{row.module}</StatusBadge>
            <StatusBadge tone="neutral">{row.action.replaceAll("_", " ")}</StatusBadge>
            <p className="text-sm text-muted-foreground">{row.createdAt.toLocaleString()}</p>
          </div>
          <p className="mt-2 text-sm font-medium">{row.title}</p>
          {row.description ? <p className="mt-1 text-sm text-muted-foreground">{row.description}</p> : null}
          <p className="mt-2 text-xs text-muted-foreground">{row.userName ?? "System"}</p>
        </div>
      ))}
    </div>
  );
}
