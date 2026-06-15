import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { buttonVariants } from "@/components/ui/button";

export default function AgencyDashboardFastagPage() {
  return (
    <section className="space-y-6">
      <PageHeader eyebrow="Agency dashboard" title="FASTag" description="FASTag sync, balances, and transaction monitoring." />
      <div className="rounded-xl border bg-card p-6">
        <p className="text-sm text-muted-foreground">Use vehicles and the jobs dashboard for FASTag automation.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link href="/agency/vehicles" className={buttonVariants({ variant: "outline" })}>Vehicles</Link>
          <Link href="/super-admin/jobs" className={buttonVariants({ variant: "outline" })}>Jobs</Link>
        </div>
      </div>
    </section>
  );
}
