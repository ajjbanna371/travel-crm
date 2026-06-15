import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function DashboardKpiCard({ title, value, description, icon: Icon, href, trend = "0%" }: { title: string; value: string | number; description: string; icon: LucideIcon; href?: string; trend?: string }) {
  const content = (
    <Card className="rounded-2xl transition hover:-translate-y-0.5 hover:shadow-md">
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">{title}</p>
            <p className="mt-2 truncate text-2xl font-semibold">{value}</p>
          </div>
          <div className="rounded-xl border bg-muted/40 p-2"><Icon className="h-4 w-4 text-muted-foreground" /></div>
        </div>
        <div className="mt-3 flex items-center justify-between gap-3 text-xs text-muted-foreground">
          <span className="truncate">{description}</span>
          <span className="font-medium text-emerald-600">{trend}</span>
        </div>
      </CardContent>
    </Card>
  );
  return href ? <Link href={href}>{content}</Link> : content;
}

export function DashboardKpiCardSkeleton() {
  return <Card className="rounded-2xl"><CardContent className="p-4"><Skeleton className="h-4 w-24" /><Skeleton className="mt-3 h-8 w-20" /><Skeleton className="mt-4 h-3 w-full" /></CardContent></Card>;
}
