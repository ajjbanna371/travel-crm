import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/badge";

type Booking = { id: string; bookingNumber: string; travelDate: Date; bookingAmount: string; paymentStatus: string; bookingStatus: string; createdAt: Date };

export function CustomerBookingsCard({ bookings }: { bookings: Booking[] }) {
  return <Card className="rounded-2xl"><CardHeader className="p-4"><CardTitle className="text-base">Booking History</CardTitle></CardHeader><CardContent className="p-4 pt-0">{bookings.length ? <div className="divide-y rounded-lg border">{bookings.map((booking) => <div key={booking.id} className="flex justify-between gap-4 p-3 text-sm"><div><p className="font-medium">{booking.bookingNumber}</p><p className="text-xs text-muted-foreground">{booking.travelDate.toLocaleDateString("en-IN")} · ₹{Number(booking.bookingAmount).toLocaleString("en-IN")}</p></div><StatusBadge tone="info">{booking.bookingStatus}</StatusBadge></div>)}</div> : <div className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">No bookings yet for this customer.</div>}</CardContent></Card>;
}
