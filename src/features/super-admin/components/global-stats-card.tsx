import type { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export function GlobalStatsCard({ title, value, description, trend, icon: Icon }: { title: string; value: string | number; description?: string; trend?: string; icon: LucideIcon }) {
  return (
    <Card className="rounded-lg">
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">{title}</p>
            <p className="mt-2 text-2xl font-semibold">{value}</p>
          </div>
          <div className="rounded-lg border bg-muted/35 p-2">
            <Icon className="h-4 w-4 text-muted-foreground" />
          </div>
        </div>
        <div className="mt-3 flex items-center justify-between gap-3 text-xs text-muted-foreground">
          <span>{description}</span>
          {trend ? <span className="font-medium text-emerald-600">{trend}</span> : null}
        </div>
      </CardContent>
    </Card>
  );
}
