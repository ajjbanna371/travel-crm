import { PageHeader } from "@/components/layout/page-header";
import { requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";
import { getUserPermissionKeys } from "@/features/permissions/permissions.service";
import { BookingCalendarView } from "@/features/bookings/components/booking-calendar-view";
import { listBookings } from "@/features/bookings/bookings.service";
export default async function BookingCalendarPage() { const tenant = await requireTenant(); await requirePermission("booking.view"); const context = { agencyId: tenant.agencyId, userId: tenant.userId, userRole: tenant.userRole, permissions: await getUserPermissionKeys(tenant.userId) }; const result = await listBookings(context, { page: 1, pageSize: 100, sortBy: "travelDate", sortDir: "asc" }); return <div className="space-y-6"><PageHeader eyebrow="Bookings" title="Booking Calendar" description="Travel-date grouped booking calendar foundation." /><BookingCalendarView bookings={result.rows} /></div>; }
