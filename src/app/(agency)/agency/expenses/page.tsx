import Link from "next/link";
import { CalendarDays, ExternalLink, IndianRupee, MapPin, ReceiptText, UserRound } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";
import { getUserPermissionKeys } from "@/features/permissions/permissions.service";
import { ExpenseActions } from "@/features/expenses/components/expense-actions";
import { listAgencyExpenses } from "@/features/expenses/expenses.service";

export default async function ExpensesPage() {
  const tenant = await requireTenant();
  await requirePermission("expense.view");
  const context = { agencyId: tenant.agencyId, userId: tenant.userId, userRole: tenant.userRole, permissions: await getUserPermissionKeys(tenant.userId) };
  const { rows, stats } = await listAgencyExpenses(context);

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Operations" title="Expenses" description="Review driver expenses, proofs, approval status, and booking links." />

      <div className="grid gap-3 md:grid-cols-3 xl:grid-cols-5">
        <Metric label="Claims" value={stats.count.toLocaleString("en-IN")} />
        <Metric label="Pending" value={`${stats.pendingCount} / ${money(stats.pending)}`} tone="warning" />
        <Metric label="Approved" value={money(stats.approved)} tone="success" />
        <Metric label="Rejected" value={money(stats.rejected)} tone="danger" />
        <Metric label="Total" value={money(stats.total)} />
      </div>

      <Card className="rounded-xl">
        <CardHeader className="p-4">
          <CardTitle className="text-base">Driver Expense Claims</CardTitle>
        </CardHeader>
        <CardContent className="p-4 pt-0">
          {rows.length ? (
            <div className="grid gap-4">
              {rows.map((expense) => (
                <div key={expense.id} className="rounded-xl border p-4">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div className="min-w-0 space-y-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-lg font-semibold">{money(Number(expense.amount))}</p>
                        <StatusBadge tone={statusTone(expense.status)}>{expense.status}</StatusBadge>
                        <StatusBadge tone="neutral">{expense.expenseType.replaceAll("_", " ")}</StatusBadge>
                      </div>
                      <div className="grid gap-3 text-sm md:grid-cols-2 xl:grid-cols-3">
                        <Info icon={UserRound} label={expense.driverName} value={expense.driverMobile} />
                        <Info icon={CalendarDays} label="Date" value={formatDateTime(expense.dateTime)} />
                        <Info icon={IndianRupee} label="Payment mode" value={expense.paymentMode.replaceAll("_", " ")} />
                        <Info icon={MapPin} label="Location" value={expense.location || "Not added"} />
                        <Info icon={ReceiptText} label="Booking" value={expense.bookingNumber || "Not linked"} />
                        <Info icon={ReceiptText} label="Approved by" value={expense.approvedByName ? `${expense.approvedByName}${expense.approvedAt ? ` on ${formatDate(expense.approvedAt)}` : ""}` : "Pending"} />
                      </div>
                      {expense.description ? <p className="rounded-lg bg-muted p-3 text-sm text-muted-foreground">{expense.description}</p> : null}
                      {expense.rejectionReason ? <p className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">Rejected: {expense.rejectionReason}</p> : null}
                    </div>
                    <div className="grid w-full gap-2 lg:w-56">
                      {expense.proofImageUrl ? <Link href={expense.proofImageUrl} target="_blank"><Button className="w-full" variant="outline" size="sm"><ExternalLink className="h-4 w-4" /> Proof</Button></Link> : null}
                      {expense.bookingId ? <Link href={`/agency/bookings/${expense.bookingId}`}><Button className="w-full" variant="outline" size="sm"><ExternalLink className="h-4 w-4" /> Booking</Button></Link> : null}
                      <ExpenseActions expenseId={expense.id} disabled={expense.status !== "PENDING"} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">No driver expense claims found.</div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function Metric({ label, value, tone = "neutral" }: { label: string; value: string; tone?: "neutral" | "success" | "warning" | "info" | "danger" }) {
  return <Card className="rounded-xl"><CardContent className="p-4"><div className="flex items-center justify-between gap-3"><p className="text-xs uppercase tracking-[0.12em] text-muted-foreground">{label}</p><StatusBadge tone={tone}><ReceiptText className="h-3 w-3" /></StatusBadge></div><p className="mt-3 text-xl font-semibold">{value}</p></CardContent></Card>;
}

function Info({ icon: Icon, label, value }: { icon: React.ComponentType<{ className?: string }>; label: string; value: string }) {
  return <div className="flex gap-3"><Icon className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" /><div><p className="font-medium">{label}</p><p className="mt-1 text-muted-foreground">{value}</p></div></div>;
}

function statusTone(status: "PENDING" | "APPROVED" | "REJECTED") {
  if (status === "APPROVED") return "success";
  if (status === "REJECTED") return "danger";
  return "warning";
}

function money(value: number) {
  return `₹${value.toLocaleString("en-IN")}`;
}

function formatDate(date: Date) {
  return date.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

function formatDateTime(date: Date) {
  return date.toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}
