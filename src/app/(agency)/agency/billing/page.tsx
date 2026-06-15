import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { buttonVariants } from "@/components/ui/button";

export default function AgencyBillingPage() {
  return (
    <section className="space-y-6">
      <PageHeader
        eyebrow="Billing"
        title="Booking Billing Hub"
        description="Open billing for tour packages, booking charges, and payment-ready documents."
      />

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border bg-card p-6">
          <h3 className="font-semibold">Booking billing</h3>
          <p className="mt-2 text-sm text-muted-foreground">
            Open a booking and fill in kilometre rate, FASTag, taxes, hotel, extra charges, bank details, and terms.
          </p>
          <Link href="/agency/bookings" className={`${buttonVariants({ variant: "outline" })} mt-4`}>
            Open bookings
          </Link>
        </div>

        <div className="rounded-xl border bg-card p-6">
          <h3 className="font-semibold">Proforma invoices</h3>
          <p className="mt-2 text-sm text-muted-foreground">
            Generate and share customer or lead-based proforma invoices in PDF, DOC, TXT, WhatsApp, or email.
          </p>
          <Link href="/agency/proforma-invoices" className={`${buttonVariants({ variant: "outline" })} mt-4`}>
            Open proforma invoices
          </Link>
        </div>

        <div className="rounded-xl border bg-card p-6">
          <h3 className="font-semibold">Agency billing settings</h3>
          <p className="mt-2 text-sm text-muted-foreground">
            Update agency bank details, billing settings, and account-level information.
          </p>
          <Link href="/agency/settings/billing" className={`${buttonVariants({ variant: "outline" })} mt-4`}>
            Open billing settings
          </Link>
        </div>
      </div>
    </section>
  );
}
