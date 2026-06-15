import { Bell, CalendarDays, Car, MapPin, Package, Phone, Route, Users } from "lucide-react";
import { StatusBadge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getTenantContext } from "@/lib/tenant";
import { getDriverDashboard } from "@/features/driver-panel/driver-panel.service";
import { DriverAssignmentActions } from "@/features/driver-panel/driver-assignment-actions";

export default async function DriverDashboardPage() {
  const tenant = await getTenantContext();
  if (!tenant || tenant.userRole !== "DRIVER" || !tenant.agencyId) throw new Error("Driver only.");
  const dashboard = await getDriverDashboard({ agencyId: tenant.agencyId, userId: tenant.userId, userRole: tenant.userRole });
  const today = new Date();
  const upcoming = dashboard.assignments.filter((item) => item.travelDate >= startOfDay(today));

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div className="flex flex-col gap-3 rounded-xl border bg-card p-5 shadow-card md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm text-muted-foreground">Driver dashboard</p>
          <h1 className="font-heading text-2xl font-semibold">{dashboard.driver.name}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{dashboard.driver.mobile}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <StatusBadge tone={dashboard.driver.status === "AVAILABLE" ? "success" : "info"}>{dashboard.driver.status.replaceAll("_", " ")}</StatusBadge>
          <StatusBadge tone="neutral">{upcoming.length} upcoming</StatusBadge>
        </div>
      </div>

      <section className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          {dashboard.assignments.length ? dashboard.assignments.map((assignment) => {
            const status = assignment.assignmentStatus ?? "ASSIGNED";
            const pending = status === "ASSIGNED" || status === "CHANGED";
            return (
              <Card key={assignment.assignmentId ?? assignment.bookingId} className="rounded-xl">
                <CardHeader className="space-y-3 p-4">
                  <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">{assignment.bookingNumber}</p>
                      <CardTitle className="text-xl">{assignment.customerName}</CardTitle>
                    </div>
                    <StatusBadge tone={status === "ACCEPTED" ? "success" : status === "REJECTED" ? "danger" : "warning"}>{status.replaceAll("_", " ")}</StatusBadge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4 p-4 pt-0">
                  <div className="grid gap-3 text-sm md:grid-cols-2">
                    <Info icon={CalendarDays} label="Travel date" value={`${formatDateTime(assignment.travelDate)}${assignment.returnDate ? ` to ${formatDate(assignment.returnDate)}` : ""}`} />
                    <Info icon={Users} label="Passengers" value={`${assignment.passengers} passenger${assignment.passengers === 1 ? "" : "s"}`} />
                    <Info icon={Phone} label="Customer phone" value={assignment.customerWhatsapp || assignment.customerMobile} />
                    <Info icon={Car} label="Vehicle" value={assignment.vehicleName ? `${assignment.vehicleName} - ${assignment.vehicleNumber}` : "Vehicle not assigned"} />
                    <Info icon={MapPin} label="Pickup" value={assignment.pickupLocation || "Not added"} />
                    <Info icon={Route} label="Drop" value={assignment.dropLocation || "Not added"} />
                    <Info icon={Package} label="Tour details" value={assignment.packageTitle || assignment.itineraryTitle || "No package or itinerary attached"} />
                    <Info icon={Bell} label="Booking status" value={`${assignment.bookingStatus.replaceAll("_", " ")} / ${assignment.tripStatus.replaceAll("_", " ")}`} />
                  </div>
                  {assignment.assignmentNotes ? <p className="rounded-lg bg-muted p-3 text-sm text-muted-foreground">{assignment.assignmentNotes}</p> : null}
                  <DriverAssignmentActions bookingId={assignment.bookingId} disabled={!pending} />
                </CardContent>
              </Card>
            );
          }) : <Card className="rounded-xl"><CardContent className="p-5 text-sm text-muted-foreground">No bookings assigned to you yet.</CardContent></Card>}
        </div>

        <Card className="rounded-xl">
          <CardHeader className="p-4">
            <CardTitle className="text-base">Notifications</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 p-4 pt-0">
            {dashboard.notifications.length ? dashboard.notifications.map((item) => (
              <div key={item.id} className="rounded-lg border p-3 text-sm">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-medium">{item.title}</p>
                  {!item.isRead ? <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-medium text-primary-foreground">New</span> : null}
                </div>
                <p className="mt-1 text-muted-foreground">{item.message}</p>
                <p className="mt-2 text-xs text-muted-foreground">{formatDateTime(item.createdAt)}</p>
              </div>
            )) : <p className="text-sm text-muted-foreground">No notifications yet.</p>}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}

function Info({ icon: Icon, label, value }: { icon: React.ComponentType<{ className?: string }>; label: string; value: string }) {
  return <div className="flex gap-3 rounded-lg border p-3"><Icon className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" /><div><p className="text-xs text-muted-foreground">{label}</p><p className="mt-1 font-medium">{value}</p></div></div>;
}

function startOfDay(date: Date) {
  const value = new Date(date);
  value.setHours(0, 0, 0, 0);
  return value;
}

function formatDate(date: Date) {
  return date.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

function formatDateTime(date: Date) {
  return date.toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}
