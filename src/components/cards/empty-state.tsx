import { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

export function EmptyState({ icon: Icon, title, description, action }: { icon: LucideIcon; title: string; description: string; action?: string }) {
  return (
    <div className="grid place-items-center rounded-xl border bg-card p-10 text-center shadow-sm">
      <div className="grid h-12 w-12 place-items-center rounded-xl bg-secondary text-primary">
        <Icon className="h-6 w-6" />
      </div>
      <h3 className="mt-4 font-heading text-lg font-semibold">{title}</h3>
      <p className="mt-2 max-w-sm text-sm text-muted-foreground">{description}</p>
      {action ? <Button className="mt-5">{action}</Button> : null}
    </div>
  );
}
