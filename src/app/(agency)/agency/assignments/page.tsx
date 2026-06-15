import Link from "next/link";
import { CalendarDays, Car, MapPin, Phone, Route, UserRound } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";
import { getUserPermissionKeys } from "@/features/permissions/permissions.service";
import { listAssignments } from "@/features/assignments/assignments.service";

export default async function AssignmentsPage() {
  const tenant = await requireTenant();
  await requirePermission("assignment.view");
  const context = { agencyId: tenant.agencyId, userId: tenant.userId, userRole: tenant.userRole, permissions: await getUserPermissionKeys(tenant.userId) };
  const assignments = await listAssignments(context);

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Operations" title="Assignments" description="Assigned bookings with driver, vehicle, customer, and driver response status." />
      {assignments.length ? (
        <div className="grid gap-4">
          {assignments.map((item) => (
            <Card key={item.bookingId} className="rounded-xl">
              <CardHeader className="flex-row items-start justify-between gap-4 p-4">
                <div>
                  <p className="text-sm text-muted-foreground">{item.bookingNumber}</p>
                  <CardTitle className="text-lg">{item.customerName}</CardTitle>
                </div>
                <div className="flex flex-wrap justify-end gap-2">
                  <StatusBadge tone={assignmentTone(item.assignmentStatus)}>{(item.assignmentStatus ?? "ASSIGNED").replaceAll("_", " ")}</StatusBadge>
                  <StatusBadge tone="neutral">{item.bookingStatus.replaceAll("_", " ")}</StatusBadge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4 p-4 pt-0">
                <div className="grid gap-3 text-sm md:grid-cols-2 xl:grid-cols-3">
                  <Info icon={CalendarDays} label="Travel" value={`${formatDateTime(item.travelDate)}${item.returnDate ? ` to ${formatDate(item.returnDate)}` : ""}`} />
                  <Info icon={Phone} label="Customer" value={item.customerMobile} />
                  <Info icon={UserRound} label="Driver" value={item.driverName ? `${item.driverName}${item.driverMobile ? ` - ${item.driverMobile}` : ""}` : "Not assigned"} />
                  <Info icon={Car} label="Vehicle" value={item.vehicleName ? `${item.vehicleName} - ${item.vehicleNumber}` : "Not assigned"} />
                  <Info icon={MapPin} label="Pickup" value={item.pickupLocation || "Not added"} />
                  <Info icon={Route} label="Drop" value={item.dropLocation || "Not added"} />
                </div>
                <div className="flex flex-col gap-3 rounded-lg bg-muted p-3 text-sm md:flex-row md:items-center md:justify-between">
                  <div>
                    <p className="font-medium">{item.packageTitle || item.itineraryTitle || "No package or custom itinerary attached"}</p>
                    <p className="text-muted-foreground">Staff: {item.staffName || "Unassigned"} · Trip: {item.tripStatus.replaceAll("_", " ")}</p>
                  </div>
                  <Link href={`/agency/bookings/${item.bookingId}`}>
                    <Button size="sm" variant="outline">Open booking</Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="rounded-xl">
          <CardContent className="p-6 text-sm text-muted-foreground">No assigned bookings found. Assign a driver or vehicle from the booking edit page.</CardContent>
        </Card>
      )}
    </div>
  );
}

function Info({ icon: Icon, label, value }: { icon: React.ComponentType<{ className?: string }>; label: string; value: string }) {
  return <div className="flex gap-3 rounded-lg border p-3"><Icon className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" /><div><p className="text-xs text-muted-foreground">{label}</p><p className="mt-1 font-medium">{value}</p></div></div>;
}

function assignmentTone(status: string | null) {
  if (status === "ACCEPTED") return "success";
  if (status === "REJECTED" || status === "CANCELLED") return "danger";
  if (status === "COMPLETED") return "info";
  return "warning";
}

function formatDate(date: Date) {
  return date.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

function formatDateTime(date: Date) {
  return date.toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}
