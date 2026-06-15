import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireSuperAdmin } from "@/lib/current-user";
import { PendingApprovalsWidget } from "@/features/super-admin/components/pending-approvals-widget";
import { PlatformRevenueChart } from "@/features/super-admin/components/platform-revenue-chart";
import { RecentAgenciesWidget } from "@/features/super-admin/components/recent-agencies-widget";
import { SuperAdminDashboardCards } from "@/features/super-admin/components/super-admin-dashboard-cards";
import {
  getAgencyGrowthStats,
  getAgencyStatusDistributionStats,
  getLatestPayments,
  getPendingAgencies,
  getPlanDistributionStats,
  getPlatformRevenueStats,
  getRecentAgencies,
  getSuperAdminDashboardStats
} from "@/features/super-admin/super-admin.service";

export default async function SuperAdminDashboardPage() {
  await requireSuperAdmin();
  const [stats, revenue, growth, plans, statuses, recentAgencies, pendingAgencies, latestPayments] = await Promise.all([
    getSuperAdminDashboardStats(),
    getPlatformRevenueStats(),
    getAgencyGrowthStats(),
    getPlanDistributionStats(),
    getAgencyStatusDistributionStats(),
    getRecentAgencies(),
    getPendingAgencies(),
    getLatestPayments()
  ]);

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Platform" title="Super Admin Dashboard" description="Global tenant governance, SaaS billing, approvals, and platform operations." />
      <SuperAdminDashboardCards stats={stats} />
      <div className="grid gap-4 xl:grid-cols-2">
        <PlatformRevenueChart title="Monthly SaaS Revenue" data={revenue.map((row) => ({ month: row.month, revenue: Number(row.revenue) }))} />
        <PlatformRevenueChart title="Agency Growth" data={growth.map((row) => ({ month: row.month, agencies: Number(row.agencies) }))} type="bar" dataKey="agencies" />
        <PlatformRevenueChart title="Plan Distribution" data={plans.map((row) => ({ name: row.name, value: Number(row.value) }))} type="pie" dataKey="value" />
        <PlatformRevenueChart title="Agency Status Distribution" data={statuses.map((row) => ({ name: row.name, value: Number(row.value) }))} type="pie" dataKey="value" />
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        <RecentAgenciesWidget agencies={recentAgencies} />
        <PendingApprovalsWidget agencies={pendingAgencies} />
      </div>
      <Card className="rounded-lg">
        <CardHeader className="p-4"><CardTitle className="text-base">Latest Payments</CardTitle></CardHeader>
        <CardContent className="p-4 pt-0">
          {latestPayments.length ? (
            <div className="divide-y rounded-lg border">
              {latestPayments.map((payment) => (
                <div key={payment.id} className="flex items-center justify-between p-3 text-sm">
                  <span>{payment.agencyName}</span>
                  <span className="font-medium">₹{Number(payment.amount).toLocaleString("en-IN")} · {payment.status}</span>
                </div>
              ))}
            </div>
          ) : <div className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">No platform payment activity yet.</div>}
        </CardContent>
      </Card>
    </div>
  );
}
