import { StatusBadge } from "@/components/ui/badge";
import type { StatusTone } from "@/types";

export type ActivityItem = {
  title: string;
  description: string;
  time: string;
  tone: StatusTone;
};

export function ActivityTimeline({ items }: { items: ActivityItem[] }) {
  return (
    <section className="rounded-xl border bg-card p-4 shadow-sm">
      <h2 className="font-heading text-base font-semibold">Activity timeline</h2>
      <div className="mt-4 space-y-4">
        {items.map((item) => (
          <div key={`${item.title}-${item.time}`} className="flex gap-3">
            <div className="mt-1 h-2.5 w-2.5 rounded-full bg-primary" />
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-semibold">{item.title}</p>
                <StatusBadge tone={item.tone}>{item.time}</StatusBadge>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">{item.description}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
