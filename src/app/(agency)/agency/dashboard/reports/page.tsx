import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { buttonVariants } from "@/components/ui/button";

export default function AgencyDashboardReportsPage() {
  return (
    <section className="space-y-6">
      <PageHeader eyebrow="Agency dashboard" title="Reports" description="Exports, summaries, and reporting access." />
      <div className="rounded-xl border bg-card p-6">
        <p className="text-sm text-muted-foreground">Use the reports module and jobs dashboard for large exports.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link href="/super-admin/reports" className={buttonVariants({ variant: "outline" })}>Platform reports</Link>
          <Link href="/super-admin/jobs" className={buttonVariants({ variant: "outline" })}>Jobs</Link>
        </div>
      </div>
    </section>
  );
}
