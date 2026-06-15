import Link from "next/link";
import { Button } from "@/components/ui/button";

export function DashboardEmptyState({ title, description, ctaLabel, href }: { title: string; description: string; ctaLabel?: string; href?: string }) {
  return (
    <div className="grid min-h-40 place-items-center rounded-lg border border-dashed p-6 text-center">
      <div>
        <p className="font-medium">{title}</p>
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">{description}</p>
        {ctaLabel && href ? <Link href={href}><Button className="mt-4" size="sm">{ctaLabel}</Button></Link> : null}
      </div>
    </div>
  );
}
