import Link from "next/link";
import { CalendarDays, Car, MapPin, Phone, Route, Search, UserRound } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";
import { getUserPermissionKeys } from "@/features/permissions/permissions.service";
import { listTripResourceSchedule } from "@/features/bookings/bookings.service";

type SearchParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function parseDate(value: string | undefined, fallback: Date) {
  if (!value) return fallback;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? fallback : date;
}

function dateInputValue(date: Date) {
  return date.toISOString().slice(0, 10);
}

export default async function OnTripPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const tenant = await requireTenant();
  await requirePermission("assignment.view");

  const params = await searchParams;
  const now = new Date();
  const defaultFrom = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const defaultTo = new Date(defaultFrom.getFullYear(), defaultFrom.getMonth(), defaultFrom.getDate() + 60, 23, 59, 59, 999);
  const from = parseDate(first(params.from), defaultFrom);
  const to = parseDate(first(params.to), defaultTo);
  to.setHours(23, 59, 59, 999);

  const context = { agencyId: tenant.agencyId, userId: tenant.userId, userRole: tenant.userRole, permissions: await getUserPermissionKeys(tenant.userId) };
  const trips = await listTripResourceSchedule(context, { from, to });
  const activeToday = trips.filter((trip) => trip.travelDate <= now && (trip.returnDate ?? trip.travelDate) >= defaultFrom);
  const upcoming = trips.filter((trip) => trip.travelDate > now);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <PageHeader eyebrow="Operations" title="On Trip" description="Check which driver and vehicle are reserved for current and upcoming trip dates." />
        <form className="grid gap-2 rounded-lg border bg-card p-3 sm:grid-cols-[1fr_1fr_auto]">
          <Input type="date" name="from" defaultValue={dateInputValue(from)} aria-label="From date" />
          <Input type="date" name="to" defaultValue={dateInputValue(to)} aria-label="To date" />
          <Button>
            <Search className="h-4 w-4" />
            Check
          </Button>
        </form>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <SummaryCard label="Trips in range" value={trips.length} />
        <SummaryCard label="On trip today" value={activeToday.length} />
        <SummaryCard label="Upcoming trips" value={upcoming.length} />
      </div>

      {trips.length ? (
        <div className="grid gap-4">
          {trips.map((trip) => (
            <Card key={trip.bookingId} className="rounded-xl">
              <CardHeader className="flex-row items-start justify-between gap-4 p-4">
                <div>
                  <p className="text-sm text-muted-foreground">{trip.bookingNumber}</p>
                  <CardTitle className="text-lg">{trip.customerName}</CardTitle>
                </div>
                <div className="flex flex-wrap justify-end gap-2">
                  <StatusBadge tone={trip.travelDate <= now && (trip.returnDate ?? trip.travelDate) >= defaultFrom ? "warning" : "info"}>
                    {trip.travelDate <= now && (trip.returnDate ?? trip.travelDate) >= defaultFrom ? "On trip" : "Upcoming"}
                  </StatusBadge>
                  <StatusBadge tone="neutral">{trip.tripStatus.replaceAll("_", " ")}</StatusBadge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4 p-4 pt-0">
                <div className="grid gap-3 text-sm md:grid-cols-2 xl:grid-cols-3">
                  <Info icon={CalendarDays} label="Trip dates" value={`${formatDate(trip.travelDate)}${trip.returnDate ? ` to ${formatDate(trip.returnDate)}` : ""}`} />
                  <Info icon={UserRound} label="Driver" value={trip.driverName ? `${trip.driverName}${trip.driverMobile ? ` - ${trip.driverMobile}` : ""}` : "No driver assigned"} />
                  <Info icon={Car} label="Vehicle" value={trip.vehicleName ? `${trip.vehicleName}${trip.vehicleNumber ? ` - ${trip.vehicleNumber}` : ""}` : "No vehicle assigned"} />
                  <Info icon={Phone} label="Customer" value={trip.customerMobile} />
                  <Info icon={MapPin} label="Pickup" value={trip.pickupLocation || "Not added"} />
                  <Info icon={Route} label="Drop" value={trip.dropLocation || "Not added"} />
                </div>
                <div className="flex flex-col gap-3 rounded-lg bg-muted p-3 text-sm md:flex-row md:items-center md:justify-between">
                  <div>
                    <p className="font-medium">{trip.packageTitle || "Custom trip"}</p>
                    <p className="text-muted-foreground">Booking: {trip.bookingStatus.replaceAll("_", " ")}</p>
                  </div>
                  <Link href={`/agency/bookings/${trip.bookingId}`}>
                    <Button size="sm" variant="outline">Open booking</Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="rounded-xl">
          <CardContent className="p-6 text-sm text-muted-foreground">No driver or vehicle bookings found for this date range.</CardContent>
        </Card>
      )}
    </div>
  );
}

function SummaryCard({ label, value }: { label: string; value: number }) {
  return (
    <Card className="rounded-xl">
      <CardContent className="p-4">
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="mt-2 text-3xl font-semibold">{value}</p>
      </CardContent>
    </Card>
  );
}

function Info({ icon: Icon, label, value }: { icon: React.ComponentType<{ className?: string }>; label: string; value: string }) {
  return <div className="flex gap-3 rounded-lg border p-3"><Icon className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" /><div><p className="text-xs text-muted-foreground">{label}</p><p className="mt-1 font-medium">{value}</p></div></div>;
}

function formatDate(date: Date) {
  return date.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}
