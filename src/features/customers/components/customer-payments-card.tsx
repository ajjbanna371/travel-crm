import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/badge";

type Payment = { id: string; bookingNumber: string; amount: string; mode: string; status: string; paymentDate: Date };

export function CustomerPaymentsCard({ payments }: { payments: Payment[] }) {
  return <Card className="rounded-2xl"><CardHeader className="p-4"><CardTitle className="text-base">Payment History</CardTitle></CardHeader><CardContent className="p-4 pt-0">{payments.length ? <div className="divide-y rounded-lg border">{payments.map((payment) => <div key={payment.id} className="flex justify-between gap-4 p-3 text-sm"><div><p className="font-medium">₹{Number(payment.amount).toLocaleString("en-IN")} · {payment.bookingNumber}</p><p className="text-xs text-muted-foreground">{payment.mode} · {payment.paymentDate.toLocaleDateString("en-IN")}</p></div><StatusBadge tone={payment.status === "PAID" ? "success" : "warning"}>{payment.status}</StatusBadge></div>)}</div> : <div className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">No payment history available.</div>}</CardContent></Card>;
}
