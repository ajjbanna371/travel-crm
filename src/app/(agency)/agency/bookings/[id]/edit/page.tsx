import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";
import { getUserPermissionKeys } from "@/features/permissions/permissions.service";
import { BookingForm } from "@/features/bookings/components/booking-form";
import { getBookingById, getCustomItineraryOptions, getCustomerOptions, getDriverAssignmentOptions, getPackageOptions, getStaffOptions, getVehicleAssignmentOptions } from "@/features/bookings/bookings.service";
export default async function EditBookingPage({ params }: { params: Promise<{ id: string }> }) {
  const tenant = await requireTenant(); await requirePermission("booking.update"); const { id } = await params;
  const context = { agencyId: tenant.agencyId, userId: tenant.userId, userRole: tenant.userRole, permissions: await getUserPermissionKeys(tenant.userId) };
  const [booking, customers, packages, customItineraries, drivers, vehicles, staff] = await Promise.all([getBookingById(context, id), getCustomerOptions(context), getPackageOptions(context), getCustomItineraryOptions(context), getDriverAssignmentOptions(context), getVehicleAssignmentOptions(context), getStaffOptions(context)]);
  if (!booking) notFound();
  return <div className="space-y-6"><PageHeader eyebrow="Bookings" title="Edit Booking" description="Update booking details, assignment, and pricing." /><BookingForm booking={booking} customers={customers} packages={packages} customItineraries={customItineraries} drivers={drivers} vehicles={vehicles} staff={staff} /></div>;
}
