import { LucideIcon } from "lucide-react";
import { StatsCard } from "@/components/cards/stats-card";

export type KpiItem = {
  title: string;
  value: string;
  change: string;
  icon: LucideIcon;
  tone?: "success" | "warning" | "danger" | "info";
};

export function KpiCards({ items }: { items: KpiItem[] }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
      {items.map((item) => (
        <StatsCard key={item.title} {...item} />
      ))}
    </div>
  );
}
