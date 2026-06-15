import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type StatsCardProps = {
  title: string;
  value: string;
  change: string;
  icon: LucideIcon;
  tone?: "success" | "warning" | "danger" | "info";
};

const toneMap = {
  success: "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300",
  warning: "bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300",
  danger: "bg-red-50 text-red-600 dark:bg-red-500/15 dark:text-red-300",
  info: "bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300"
};

export function StatsCard({ title, value, change, icon: Icon, tone = "info" }: StatsCardProps) {
  return (
    <article className="rounded-xl border bg-card p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-card">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">{title}</p>
          <p className="mt-2 font-heading text-2xl font-semibold">{value}</p>
        </div>
        <div className={cn("grid h-10 w-10 place-items-center rounded-lg", toneMap[tone])}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
      <p className="mt-4 text-xs font-medium text-muted-foreground">{change}</p>
    </article>
  );
}
