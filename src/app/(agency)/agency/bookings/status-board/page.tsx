import { PageHeader } from "@/components/layout/page-header";
import { requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";
import { getUserPermissionKeys } from "@/features/permissions/permissions.service";
import { BookingStatusBoard } from "@/features/bookings/components/booking-status-board";
import { listBookings } from "@/features/bookings/bookings.service";
export default async function BookingStatusBoardPage() { const tenant = await requireTenant(); await requirePermission("booking.view"); const context = { agencyId: tenant.agencyId, userId: tenant.userId, userRole: tenant.userRole, permissions: await getUserPermissionKeys(tenant.userId) }; const result = await listBookings(context, { page: 1, pageSize: 200 }); return <div className="space-y-6"><PageHeader eyebrow="Bookings" title="Status Board" description="Kanban-style status board foundation. Drag/drop comes later." /><BookingStatusBoard bookings={result.rows} /></div>; }
