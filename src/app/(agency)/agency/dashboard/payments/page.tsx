import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { buttonVariants } from "@/components/ui/button";

export default function AgencyDashboardPaymentsPage() {
  return (
    <section className="space-y-6">
      <PageHeader eyebrow="Agency dashboard" title="Payments" description="Quick access to payment tracking and collections." />
      <div className="rounded-xl border bg-card p-6">
        <p className="text-sm text-muted-foreground">Use bookings and payments modules for full payment workflows.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link href="/agency/bookings" className={buttonVariants({ variant: "outline" })}>Bookings</Link>
          <Link href="/super-admin/payments" className={buttonVariants({ variant: "outline" })}>Platform payments</Link>
        </div>
      </div>
    </section>
  );
}
