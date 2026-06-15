import { redirect } from "next/navigation";
import Link from "next/link";
import { AlertTriangle, ArrowRight, Bus, Car } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";
import { getAgencyProfileCompletion } from "@/features/agency-settings/agency-profile-completion";
import { getUserPermissionKeys } from "@/features/permissions/permissions.service";
import { getAgencyById } from "@/features/super-admin/super-admin.service";
import { AgencyDashboardShell } from "@/features/dashboard/components/agency-dashboard-shell";
import { BookingStatusChart } from "@/features/dashboard/components/booking-status-chart";
import { CustomerGrowthChart } from "@/features/dashboard/components/customer-growth-chart";
import { DashboardDateFilter } from "@/features/dashboard/components/dashboard-date-filter";
import { DashboardKpiGrid } from "@/features/dashboard/components/dashboard-kpi-grid";
import { DriverExpenseChart } from "@/features/dashboard/components/driver-expense-chart";
import { DriverStatusWidget } from "@/features/dashboard/components/driver-status-widget";
import { LeadSourceChart } from "@/features/dashboard/components/lead-source-chart";
import { PackageSalesChart } from "@/features/dashboard/components/package-sales-chart";
import { PendingApprovalsWidget } from "@/features/dashboard/components/pending-approvals-widget";
import { QuickActionsWidget } from "@/features/dashboard/components/quick-actions-widget";
import { RecentBookingsWidget } from "@/features/dashboard/components/recent-bookings-widget";
import { RecentLeadsWidget } from "@/features/dashboard/components/recent-leads-widget";
import { RevenueChart } from "@/features/dashboard/components/revenue-chart";
import { UpcomingTripsWidget } from "@/features/dashboard/components/upcoming-trips-widget";
import { VehicleStatusWidget } from "@/features/dashboard/components/vehicle-status-widget";
import { getDashboardData, getDashboardDateRange } from "@/features/dashboard/dashboard.service";

export default async function AgencyDashboardPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const tenant = await requireTenant();
  if (tenant.userRole === "DRIVER") redirect("/driver/dashboard");
  if (tenant.userRole === "STAFF") await requirePermission("dashboard.view");

  const params = await searchParams;
  const permissions = await getUserPermissionKeys(tenant.userId);
  const dateRange = getDashboardDateRange(params);
  const [data, agencyDetail] = await Promise.all([
    getDashboardData({
      agencyId: tenant.agencyId,
      userId: tenant.userId,
      userRole: tenant.userRole,
      permissions,
      dateRange
    }),
    tenant.userRole === "AGENCY_ADMIN" ? getAgencyById(tenant.agencyId) : Promise.resolve(null)
  ]);
  const profileCompletion = agencyDetail ? getAgencyProfileCompletion(agencyDetail.agency) : { isComplete: true, missingFields: [] };

  const can = data.permissions;

  return (
    <AgencyDashboardShell>
      <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <PageHeader eyebrow="Agency dashboard" title="Dashboard" description="Overview of your travel business operations, revenue, fleet, and follow-ups." />
        <DashboardDateFilter dateRange={dateRange} />
      </div>

      {!profileCompletion.isComplete ? (
        <Card className="rounded-lg border-amber-200 bg-amber-50 shadow-none">
          <CardContent className="flex flex-col gap-4 p-4 text-amber-900 md:flex-row md:items-center md:justify-between">
            <div className="flex gap-3">
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-white text-amber-700">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <p className="font-semibold">Complete your agency profile first</p>
                <p className="mt-1 text-sm text-amber-800">Missing: {profileCompletion.missingFields.map((field) => field.label).join(", ")}.</p>
              </div>
            </div>
            <Button asChild variant="outline" className="border-amber-300 bg-white hover:bg-amber-100">
              <Link href="/agency/settings">
                Complete profile
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      ) : null}

      {can.canViewBookings && (can.canViewVehicles || can.canViewDrivers) ? (
        <div className="grid gap-4 md:grid-cols-2">
          {can.canViewVehicles ? (
            <Card className="rounded-lg border-blue-100 bg-blue-50/70 shadow-none">
              <CardContent className="flex items-center justify-between gap-4 p-4">
                <div>
                  <p className="text-sm font-medium text-blue-900">Vehicles on trip today</p>
                  <p className="mt-1 text-xs text-blue-700">Assigned vehicles for trips running on the current date.</p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="grid h-10 w-10 place-items-center rounded-lg bg-white text-blue-700">
                    <Car className="h-5 w-5" />
                  </div>
                  <p className="text-3xl font-semibold text-blue-950">{data.stats.vehiclesOnTripToday}</p>
                </div>
              </CardContent>
            </Card>
          ) : null}
          {can.canViewDrivers ? (
            <Card className="rounded-lg border-emerald-100 bg-emerald-50/70 shadow-none">
              <CardContent className="flex items-center justify-between gap-4 p-4">
                <div>
                  <p className="text-sm font-medium text-emerald-900">Drivers on trip today</p>
                  <p className="mt-1 text-xs text-emerald-700">Assigned drivers for trips running on the current date.</p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="grid h-10 w-10 place-items-center rounded-lg bg-white text-emerald-700">
                    <Bus className="h-5 w-5" />
                  </div>
                  <p className="text-3xl font-semibold text-emerald-950">{data.stats.driversOnTripToday}</p>
                </div>
              </CardContent>
            </Card>
          ) : null}
        </div>
      ) : null}

      <DashboardKpiGrid stats={data.stats} permissions={can} />

      <div className="grid gap-4 xl:grid-cols-12">
        {can.canViewPayments ? <div className="xl:col-span-8"><RevenueChart data={data.revenueChart} /></div> : null}
        {can.canViewBookings ? <div className="xl:col-span-4"><BookingStatusChart data={data.bookingStatusChart.map((row) => ({ name: row.name, value: Number(row.value) }))} /></div> : null}
      </div>

      <div className="grid gap-4 xl:grid-cols-12">
        {can.canViewBookings ? <div className="xl:col-span-7"><UpcomingTripsWidget trips={data.upcomingTrips} /></div> : null}
        <div className="xl:col-span-5"><PendingApprovalsWidget approvals={data.pendingApprovals} /></div>
      </div>

      <div className="grid gap-4 xl:grid-cols-12">
        {can.canViewBookings ? <div className="xl:col-span-7"><RecentBookingsWidget bookings={data.recentBookings} /></div> : null}
        {can.canViewLeads ? <div className="xl:col-span-5"><RecentLeadsWidget leads={data.recentLeads} /></div> : null}
      </div>

      <div className="grid gap-4 xl:grid-cols-12">
        {can.canViewLeads ? <div className="xl:col-span-4"><LeadSourceChart data={data.leadSourceChart.map((row) => ({ name: row.name, value: Number(row.value) }))} /></div> : null}
        {can.canViewBookings ? <div className="xl:col-span-4"><PackageSalesChart data={data.packageSalesChart} /></div> : null}
        {can.canViewCustomers ? <div className="xl:col-span-4"><CustomerGrowthChart data={data.customerGrowthChart.map((row) => ({ month: row.month, value: Number(row.value) }))} /></div> : null}
      </div>

      <div className="grid gap-4 xl:grid-cols-12">
        {can.canViewVehicles ? <div className="xl:col-span-3"><VehicleStatusWidget data={data.vehicleStatus.map((row) => ({ name: row.name, value: Number(row.value) }))} /></div> : null}
        {can.canViewDrivers ? <div className="xl:col-span-3"><DriverStatusWidget data={data.driverStatus.map((row) => ({ name: row.name, value: Number(row.value) }))} /></div> : null}
        {can.canViewExpenses ? <div className="xl:col-span-3"><DriverExpenseChart data={data.driverExpenseChart} /></div> : null}
        <div className="xl:col-span-3"><QuickActionsWidget permissions={permissions} /></div>
      </div>

      {(can.canViewPayments || can.canViewExpenses) ? (
        <div className="grid gap-4 xl:grid-cols-12">
          <div className="xl:col-span-12"><RevenueChart title="Profit/Loss Report" data={data.profitLossChart.map((row) => ({ month: row.month, value: row.profit }))} /></div>
        </div>
      ) : null}
    </AgencyDashboardShell>
  );
}
