import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireSuperAdmin } from "@/lib/current-user";
import { PlatformRevenueChart } from "@/features/super-admin/components/platform-revenue-chart";
import { getAgencyGrowthStats, getAgencyStatusDistributionStats, getGlobalReportStats, getPlanDistributionStats, getPlatformRevenueStats } from "@/features/super-admin/super-admin.service";

export default async function ReportsPage() {
  await requireSuperAdmin();
  const [growth, revenue, plans, statuses, reports] = await Promise.all([getAgencyGrowthStats(), getPlatformRevenueStats(), getPlanDistributionStats(), getAgencyStatusDistributionStats(), getGlobalReportStats()]);
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Reports" title="Global Reports" description="Platform-level analytics foundation for growth, revenue, conversion, and tenant performance." />
      <div className="grid gap-4 xl:grid-cols-2">
        <PlatformRevenueChart title="Agency Growth" data={growth.map((row) => ({ month: row.month, agencies: Number(row.agencies) }))} type="bar" dataKey="agencies" />
        <PlatformRevenueChart title="Revenue by Month" data={revenue.map((row) => ({ month: row.month, revenue: Number(row.revenue) }))} />
        <PlatformRevenueChart title="Revenue by Plan" data={plans.map((row) => ({ name: row.name, value: Number(row.value) }))} type="pie" dataKey="value" />
        <PlatformRevenueChart title="Active vs Inactive Agencies" data={statuses.map((row) => ({ name: row.name, value: Number(row.value) }))} type="pie" dataKey="value" />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="rounded-lg"><CardHeader className="p-4"><CardTitle className="text-base">Top Agencies by Bookings</CardTitle></CardHeader><CardContent className="p-4 pt-0">{reports.topAgenciesByBookings.length ? reports.topAgenciesByBookings.map((row) => <div key={row.agencyName} className="flex justify-between border-b py-2 text-sm"><span>{row.agencyName}</span><span className="font-medium">{Number(row.bookings)}</span></div>) : <Empty />}</CardContent></Card>
        <Card className="rounded-lg"><CardHeader className="p-4"><CardTitle className="text-base">Top Agency by Revenue</CardTitle></CardHeader><CardContent className="p-4 pt-0">{reports.topAgencyRevenue ? <div className="text-sm"><p className="font-medium">{reports.topAgencyRevenue.agencyName}</p><p className="mt-2 text-2xl font-semibold">₹{Number(reports.topAgencyRevenue.revenue).toLocaleString("en-IN")}</p></div> : <Empty />}</CardContent></Card>
      </div>
      <div className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">Trial conversion reporting foundation: conversion attribution will be added once SaaS invoice/payment events are introduced.</div>
    </div>
  );
}

function Empty() {
  return <div className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">No data available yet.</div>;
}
