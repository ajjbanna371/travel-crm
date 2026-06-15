import { StatusBadge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BOOKING_BADGE_TONES } from "../dashboard.constants";
import { DashboardEmptyState } from "./dashboard-empty-state";

type Booking = { id: string; bookingNumber: string; customerName: string; packageTitle: string | null; amount: string; status: string; createdAt: Date };

export function RecentBookingsWidget({ bookings }: { bookings: Booking[] }) {
  return <Card className="rounded-2xl"><CardHeader className="p-4"><CardTitle className="text-base">Recent Bookings</CardTitle></CardHeader><CardContent className="p-4 pt-0">{bookings.length ? <div className="overflow-x-auto"><table className="w-full min-w-[560px] text-sm"><thead><tr className="border-b text-left text-xs uppercase tracking-[0.12em] text-muted-foreground"><th className="p-2">Booking</th><th>Customer</th><th>Package</th><th>Amount</th><th>Status</th><th>Created</th></tr></thead><tbody>{bookings.map((booking) => <tr key={booking.id} className="border-b hover:bg-muted/40"><td className="p-2 font-medium">{booking.bookingNumber}</td><td>{booking.customerName}</td><td>{booking.packageTitle || "Custom"}</td><td>₹{Number(booking.amount).toLocaleString("en-IN")}</td><td><StatusBadge tone={BOOKING_BADGE_TONES[booking.status] ?? "neutral"}>{booking.status}</StatusBadge></td><td>{booking.createdAt.toLocaleDateString("en-IN")}</td></tr>)}</tbody></table></div> : <DashboardEmptyState title="No bookings" description="Create your first booking to start tracking trips." ctaLabel="Create booking" href="/agency/dashboard/bookings/new" />}</CardContent></Card>;
}
