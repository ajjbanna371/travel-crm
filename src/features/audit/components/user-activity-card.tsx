import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ActivityLogRow } from "../audit.types";

export function UserActivityCard({ rows }: { rows: Array<ActivityLogRow & { userName?: string | null }> }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent activity</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {rows.map((row) => (
          <div key={row.id} className="border-b pb-3 last:border-b-0 last:pb-0">
            <p className="text-sm font-medium">{row.title}</p>
            <p className="text-xs text-muted-foreground">{row.module} • {row.createdAt.toLocaleString()}</p>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
