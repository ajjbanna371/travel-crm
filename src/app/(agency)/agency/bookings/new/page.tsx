import { PageHeader } from "@/components/layout/page-header";
import { requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";
import { getUserPermissionKeys } from "@/features/permissions/permissions.service";
import { getLeadById } from "@/features/leads/leads.service";
import { BookingForm } from "@/features/bookings/components/booking-form";
import { getCustomItineraryOptions, getCustomerOptions, getDriverAssignmentOptions, getPackageOptions, getStaffOptions, getVehicleAssignmentOptions } from "@/features/bookings/bookings.service";
export default async function NewBookingPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const tenant = await requireTenant(); await requirePermission("booking.create");
  const params = await searchParams;
  const context = { agencyId: tenant.agencyId, userId: tenant.userId, userRole: tenant.userRole, permissions: await getUserPermissionKeys(tenant.userId) };
  const [customers, packages, customItineraries, drivers, vehicles, staff, lead] = await Promise.all([
    getCustomerOptions(context),
    getPackageOptions(context),
    getCustomItineraryOptions(context),
    getDriverAssignmentOptions(context),
    getVehicleAssignmentOptions(context),
    getStaffOptions(context),
    params.leadId ? getLeadById(context, params.leadId) : Promise.resolve(null)
  ]);
  const customerPrefill = params.customerId ? customers.find((customer) => customer.id === params.customerId) ?? null : null;
  const prefill = lead?.lead ? {
    customerId: lead.lead.convertedCustomerId ?? "",
    travelDate: lead.lead.travelDate?.toISOString().slice(0, 10) ?? "",
    returnDate: lead.lead.tripEndDate?.toISOString().slice(0, 10) ?? "",
    passengers: lead.lead.persons ?? 1,
    adults: lead.lead.adults ?? lead.lead.persons ?? 1,
    children: lead.lead.children ?? 0,
    pickupLocation: lead.lead.pickupLocation ?? "",
    dropLocation: lead.lead.dropLocation ?? "",
    notes: [
      `Converted from lead. Destination: ${lead.lead.destination ?? ""}`,
      lead.lead.vehicleType ? `Vehicle request: ${lead.lead.vehicleType}` : null,
      lead.lead.websitePage ? `Website page: ${lead.lead.websitePage}` : null,
      lead.lead.websiteFormName ? `Website form: ${lead.lead.websiteFormName}` : null,
      lead.lead.requestedBenefits ? `Requested benefits: ${lead.lead.requestedBenefits}` : null
    ].filter(Boolean).join(" | ")
  } : customerPrefill ? {
    customerId: customerPrefill.id,
    travelDate: "",
    returnDate: "",
    passengers: 1,
    adults: 1,
    children: 0,
    pickupLocation: "",
    dropLocation: "",
    notes: `Created from customer ${customerPrefill.name}.`
  } : undefined;
  return <div className="space-y-6"><PageHeader eyebrow="Bookings" title="New Booking" description="Create a manual booking inside your agency workspace." /><BookingForm prefill={prefill} customers={customers} packages={packages} customItineraries={customItineraries} drivers={drivers} vehicles={vehicles} staff={staff} /></div>;
}
