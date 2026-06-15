import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { buttonVariants } from "@/components/ui/button";

export default function AgencyDashboardAssignmentsPage() {
  return (
    <section className="space-y-6">
      <PageHeader eyebrow="Agency dashboard" title="Assignments" description="Quick access to booking assignments and trip operations." />
      <div className="rounded-xl border bg-card p-6">
        <p className="text-sm text-muted-foreground">Open the main bookings and drivers modules to manage assignments.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link href="/agency/bookings/status-board" className={buttonVariants({ variant: "outline" })}>Bookings board</Link>
          <Link href="/agency/drivers" className={buttonVariants({ variant: "outline" })}>Drivers</Link>
        </div>
      </div>
    </section>
  );
}
