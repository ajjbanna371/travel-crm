import Link from "next/link";
import { CalendarDays, Columns3, Plus } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";
import { getUserPermissionKeys } from "@/features/permissions/permissions.service";
import { BookingExportButton } from "@/features/bookings/components/booking-export-button";
import { BookingFilters } from "@/features/bookings/components/booking-filters";
import { BookingTable } from "@/features/bookings/components/booking-table";
import { bookingFiltersSchema } from "@/features/bookings/bookings.schema";
import { getBookingStats, getDriverAssignmentOptions, getPackageOptions, getStaffOptions, getVehicleAssignmentOptions, listBookings } from "@/features/bookings/bookings.service";

export default async function BookingsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const tenant = await requireTenant(); await requirePermission("booking.view");
  const params = await searchParams; const filters = bookingFiltersSchema.parse(params);
  const context = { agencyId: tenant.agencyId, userId: tenant.userId, userRole: tenant.userRole, permissions: await getUserPermissionKeys(tenant.userId) };
  const [result, stats, packages, staff, drivers, vehicles] = await Promise.all([listBookings(context, filters), getBookingStats(context), getPackageOptions(context), getStaffOptions(context), getDriverAssignmentOptions(context), getVehicleAssignmentOptions(context)]);
  return <div className="space-y-6"><div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between"><PageHeader eyebrow="Operations" title="Bookings" description="Manage customer bookings, statuses, payments, and booking timelines." /><div className="flex gap-2"><BookingExportButton params={params} /><Link href="/agency/bookings/calendar"><Button variant="outline"><CalendarDays className="h-4 w-4" /> Calendar</Button></Link><Link href="/agency/bookings/status-board"><Button variant="outline"><Columns3 className="h-4 w-4" /> Board</Button></Link><Link href="/agency/bookings/new"><Button><Plus className="h-4 w-4" /> New booking</Button></Link></div></div><div className="grid gap-3 md:grid-cols-5"><Metric label="Total" value={stats.total}/><Metric label="Pending" value={stats.pending}/><Metric label="Confirmed" value={stats.confirmed}/><Metric label="Completed" value={stats.completed}/><Metric label="Cancelled" value={stats.cancelled}/></div><BookingFilters params={params} packages={packages} staff={staff} />{result.rows.length ? <BookingTable bookings={result.rows} staff={staff} drivers={drivers} vehicles={vehicles} /> : <Card className="rounded-xl"><CardContent className="grid min-h-52 place-items-center p-6 text-center text-muted-foreground">No bookings found.</CardContent></Card>}<p className="text-sm text-muted-foreground">Showing page {result.page} · {result.total} total bookings · bulk selection foundation is available.</p></div>;
}
function Metric({ label, value }: { label: string; value: number }) { return <Card className="rounded-xl"><CardContent className="p-4"><p className="text-xs uppercase tracking-[0.12em] text-muted-foreground">{label}</p><p className="mt-2 text-2xl font-semibold">{value}</p></CardContent></Card>; }
