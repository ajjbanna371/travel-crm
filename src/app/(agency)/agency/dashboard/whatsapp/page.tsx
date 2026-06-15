import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { buttonVariants } from "@/components/ui/button";
import { requireTenant } from "@/lib/tenant";
import { getWhatsappConnection } from "@/features/whatsapp/whatsapp.service";

export default async function AgencyDashboardWhatsAppPage() {
  const tenant = await requireTenant();
  const connection = await getWhatsappConnection({ agencyId: tenant.agencyId, userId: tenant.userId });

  return (
    <section className="space-y-6">
      <PageHeader eyebrow="Agency dashboard" title="WhatsApp" description="Queued WhatsApp sends, templates, and message status." />
      <div className="rounded-xl border bg-card p-6">
        <p className="text-sm text-muted-foreground">
          {connection?.status === "CONNECTED" ? `Connected as ${connection.businessName} (${connection.phoneNumber}).` : "WhatsApp inbox is disconnected."}
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link href="/agency/whatsapp" className={buttonVariants({ variant: "outline" })}>{connection?.status === "CONNECTED" ? "Manage inbox" : "Connect inbox"}</Link>
          <Link href="/agency/activity" className={buttonVariants({ variant: "outline" })}>Activity</Link>
          <Link href="/super-admin/jobs" className={buttonVariants({ variant: "outline" })}>Jobs</Link>
        </div>
      </div>
    </section>
  );
}
