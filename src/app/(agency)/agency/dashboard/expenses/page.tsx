import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { buttonVariants } from "@/components/ui/button";

export default function AgencyDashboardExpensesPage() {
  return (
    <section className="space-y-6">
      <PageHeader eyebrow="Agency dashboard" title="Expenses" description="Driver and agency expense approvals." />
      <div className="rounded-xl border bg-card p-6">
        <p className="text-sm text-muted-foreground">Open the driver panel or bookings workflow to manage expense claims.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link href="/agency/drivers" className={buttonVariants({ variant: "outline" })}>Drivers</Link>
          <Link href="/agency/bookings" className={buttonVariants({ variant: "outline" })}>Bookings</Link>
        </div>
      </div>
    </section>
  );
}
