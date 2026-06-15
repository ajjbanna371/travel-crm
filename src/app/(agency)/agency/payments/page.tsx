import Link from "next/link";
import { CreditCard, ExternalLink, IndianRupee, ReceiptText, UserRound } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";
import { getUserPermissionKeys } from "@/features/permissions/permissions.service";
import { listAgencyPayments } from "@/features/payments/payments.service";

export default async function PaymentsPage() {
  const tenant = await requireTenant();
  await requirePermission("payment.view");
  const context = { agencyId: tenant.agencyId, userId: tenant.userId, userRole: tenant.userRole, permissions: await getUserPermissionKeys(tenant.userId) };
  const { rows, stats } = await listAgencyPayments(context);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <PageHeader eyebrow="Operations" title="Payments" description="Track booking payments, dues, refunds, and transaction references." />
        <Link href="/agency/bookings">
          <Button>
            <ReceiptText className="h-4 w-4" />
            Add from booking
          </Button>
        </Link>
      </div>

      <div className="grid gap-3 md:grid-cols-3 xl:grid-cols-6">
        <Metric label="Transactions" value={stats.count.toLocaleString("en-IN")} />
        <Metric label="Paid" value={money(stats.paid)} tone="success" />
        <Metric label="Pending" value={money(stats.pending)} tone="warning" />
        <Metric label="Partial" value={money(stats.partial)} tone="info" />
        <Metric label="Refunded" value={money(stats.refunded)} />
        <Metric label="Failed" value={money(stats.failed)} tone="danger" />
      </div>

      <Card className="rounded-xl">
        <CardHeader className="p-4">
          <CardTitle className="text-base">Recent Payments</CardTitle>
        </CardHeader>
        <CardContent className="p-4 pt-0">
          {rows.length ? (
            <div className="divide-y rounded-lg border">
              {rows.map((payment) => (
                <div key={payment.id} className="grid gap-4 p-4 text-sm lg:grid-cols-[1.2fr_1fr_1fr_auto] lg:items-center">
                  <div>
                    <div className="flex items-center gap-2">
                      <IndianRupee className="h-4 w-4 text-muted-foreground" />
                      <p className="font-semibold">{money(Number(payment.amount))}</p>
                      <PaymentBadge status={payment.status} />
                    </div>
                    <p className="mt-1 text-muted-foreground">{payment.mode.replaceAll("_", " ")} · {formatDateTime(payment.paymentDate)}</p>
                    {payment.transactionId ? <p className="mt-1 text-xs text-muted-foreground">Ref: {payment.transactionId}</p> : null}
                  </div>
                  <Info icon={ReceiptText} label={payment.bookingNumber} value={payment.packageTitle || "Custom booking"} />
                  <Info icon={UserRound} label={payment.customerName} value={payment.customerMobile} />
                  <Link href={`/agency/bookings/${payment.bookingId}`}>
                    <Button size="sm" variant="outline">
                      <ExternalLink className="h-4 w-4" />
                      Booking
                    </Button>
                  </Link>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">No payment transactions found. Open a booking and add a payment to see it here.</div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function Metric({ label, value, tone = "neutral" }: { label: string; value: string; tone?: "neutral" | "success" | "warning" | "info" | "danger" }) {
  return <Card className="rounded-xl"><CardContent className="p-4"><div className="flex items-center justify-between gap-3"><p className="text-xs uppercase tracking-[0.12em] text-muted-foreground">{label}</p><StatusBadge tone={tone}><CreditCard className="h-3 w-3" /></StatusBadge></div><p className="mt-3 text-xl font-semibold">{value}</p></CardContent></Card>;
}

function Info({ icon: Icon, label, value }: { icon: React.ComponentType<{ className?: string }>; label: string; value: string }) {
  return <div className="flex gap-3"><Icon className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" /><div><p className="font-medium">{label}</p><p className="mt-1 text-muted-foreground">{value}</p></div></div>;
}

function PaymentBadge({ status }: { status: "PENDING" | "PARTIAL" | "PAID" | "REFUNDED" | "FAILED" }) {
  const tone = status === "PAID" ? "success" : status === "FAILED" ? "danger" : status === "PARTIAL" ? "info" : status === "REFUNDED" ? "neutral" : "warning";
  return <StatusBadge tone={tone}>{status}</StatusBadge>;
}

function money(value: number) {
  return `₹${value.toLocaleString("en-IN")}`;
}

function formatDateTime(date: Date) {
  return date.toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}
