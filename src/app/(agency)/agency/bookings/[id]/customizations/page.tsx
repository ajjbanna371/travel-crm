import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";
import { getUserPermissionKeys } from "@/features/permissions/permissions.service";
import { getBookingById } from "@/features/bookings/bookings.service";
import { getBookingCustomizations } from "@/features/customizations/customizations.service";
import { CustomizationStatusBadge } from "@/features/customizations/components/customization-status-badge";
import { CustomizationTypeBadge } from "@/features/customizations/components/customization-type-badge";

export default async function BookingCustomizationsPage({ params }: { params: Promise<{ id: string }> }) {
  const tenant = await requireTenant();
  await requirePermission("booking.view");
  const { id } = await params;
  const context = { agencyId: tenant.agencyId, userId: tenant.userId, userRole: tenant.userRole, permissions: await getUserPermissionKeys(tenant.userId) };
  const [booking, customizations] = await Promise.all([getBookingById(context, id), getBookingCustomizations(context, id)]);
  if (!booking) notFound();
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Booking customizations" title={booking.bookingNumber} description="All customization requests linked to this booking." />
      {customizations.length ? <div className="grid gap-3">{customizations.map((item) => <Card key={item.id} className="rounded-xl"><CardContent className="flex flex-col gap-3 p-4 md:flex-row md:items-center md:justify-between"><div className="space-y-2"><div className="flex flex-wrap gap-2"><CustomizationStatusBadge status={item.status} />{item.requestType.split(",").map((type) => <CustomizationTypeBadge key={type} type={type} />)}</div><p className="text-sm text-muted-foreground">Submitted {item.createdAt.toLocaleDateString("en-IN")} · Price change {item.priceChange ? `₹${Number(item.priceChange).toLocaleString("en-IN")}` : "-"}</p></div><Link href={`/agency/customizations/${item.id}`}><Button variant="outline">Open request</Button></Link></CardContent></Card>)}</div> : <Card className="rounded-xl"><CardContent className="grid min-h-48 place-items-center p-6 text-center text-muted-foreground">No customization requests are linked to this booking.</CardContent></Card>}
    </div>
  );
}
