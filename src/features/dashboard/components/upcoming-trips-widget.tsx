import { StatusBadge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BOOKING_BADGE_TONES } from "../dashboard.constants";
import { DashboardEmptyState } from "./dashboard-empty-state";

type Trip = { id: string; bookingNumber: string; customerName: string; packageTitle: string | null; travelDate: Date; driverName: string | null; vehicleName: string | null; vehicleNumber: string | null; bookingStatus: string };

export function UpcomingTripsWidget({ trips }: { trips: Trip[] }) {
  return <Card className="rounded-2xl"><CardHeader className="p-4"><CardTitle className="text-base">Upcoming Trips</CardTitle></CardHeader><CardContent className="p-4 pt-0">{trips.length ? <div className="divide-y rounded-lg border">{trips.map((trip) => <div key={trip.id} className="grid gap-2 p-3 text-sm hover:bg-muted/40 md:grid-cols-[1fr_auto]"><div><p className="font-medium">{trip.bookingNumber} · {trip.customerName}</p><p className="text-xs text-muted-foreground">{trip.packageTitle || "Custom trip"} · {trip.travelDate.toLocaleDateString("en-IN")}</p><p className="text-xs text-muted-foreground">{trip.driverName || "No driver"} · {trip.vehicleName || "No vehicle"} {trip.vehicleNumber ? `(${trip.vehicleNumber})` : ""}</p></div><StatusBadge tone={BOOKING_BADGE_TONES[trip.bookingStatus] ?? "neutral"}>{trip.bookingStatus}</StatusBadge></div>)}</div> : <DashboardEmptyState title="No upcoming trips" description="Confirmed and assigned future trips will appear here." ctaLabel="Create booking" href="/agency/dashboard/bookings/new" />}</CardContent></Card>;
}
