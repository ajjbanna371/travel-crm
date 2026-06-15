import { CreditCard, Landmark, Wallet } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireSuperAdmin } from "@/lib/current-user";
import { getBillingOverview } from "@/features/super-admin/super-admin.service";

export default async function PaymentsPage() {
  await requireSuperAdmin();
  const billing = await getBillingOverview();
  const expired = billing.subscriptions.filter((item) => item.subscriptionStatus === "EXPIRED" || (item.expiresAt && item.expiresAt < new Date())).length;
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Billing" title="SaaS Billing Overview" description="Subscription status, recurring revenue estimate, renewals, and payment gateway placeholders." />
      <div className="grid gap-4 md:grid-cols-3">
        <Metric title="Monthly Recurring Revenue" value={`₹${billing.monthlyRecurringRevenue.toLocaleString("en-IN")}`} />
        <Metric title="Expired Plans" value={expired} />
        <Metric title="Upcoming Renewals" value={billing.subscriptions.filter((item) => item.expiresAt && item.expiresAt > new Date()).length} />
      </div>
      <Card className="rounded-lg">
        <CardHeader className="p-4"><CardTitle className="text-base">Agency Subscriptions</CardTitle></CardHeader>
        <CardContent className="overflow-x-auto p-4 pt-0">
          <table className="w-full min-w-[760px] text-sm"><thead><tr className="border-b text-left text-xs uppercase tracking-[0.12em] text-muted-foreground"><th className="p-3">Agency</th><th>Plan</th><th>Status</th><th>Amount</th><th>Trial Ends</th><th>Expiry</th></tr></thead><tbody>{billing.subscriptions.map((item) => <tr key={`${item.agencyId}-${item.planName}`} className="border-b"><td className="p-3 font-medium">{item.agencyName}</td><td>{item.planName}</td><td>{item.subscriptionStatus}</td><td>₹{Number(item.priceMonthly).toLocaleString("en-IN")}</td><td>{item.trialEndsAt?.toLocaleDateString("en-IN") || "-"}</td><td>{item.expiresAt?.toLocaleDateString("en-IN") || "-"}</td></tr>)}</tbody></table>
        </CardContent>
      </Card>
      <div className="grid gap-4 md:grid-cols-3">
        <Placeholder icon={Wallet} title="Razorpay" />
        <Placeholder icon={CreditCard} title="Stripe" />
        <Placeholder icon={Landmark} title="Manual payment entry" />
      </div>
    </div>
  );
}

function Metric({ title, value }: { title: string; value: string | number }) {
  return <Card className="rounded-lg"><CardContent className="p-4"><p className="text-xs uppercase tracking-[0.12em] text-muted-foreground">{title}</p><p className="mt-2 text-2xl font-semibold">{value}</p></CardContent></Card>;
}
function Placeholder({ icon: Icon, title }: { icon: typeof Wallet; title: string }) {
  return <Card className="rounded-lg"><CardContent className="flex items-center gap-3 p-4"><Icon className="h-5 w-5 text-muted-foreground" /><span className="text-sm font-medium">{title} placeholder</span></CardContent></Card>;
}
