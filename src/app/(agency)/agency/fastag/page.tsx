import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";
import { getUserPermissionKeys } from "@/features/permissions/permissions.service";
import { getVehicleOptions } from "@/features/vehicles/vehicles.service";
import { fastagFiltersSchema } from "@/features/fastag/fastag.schema";
import { getFastagDashboard, listFastagAccounts, listFastagTransactions } from "@/features/fastag/fastag.service";
import { FastagAccountForm } from "@/features/fastag/components/fastag-account-form";
import { FastagAccountTable } from "@/features/fastag/components/fastag-account-table";
import { FastagFilters } from "@/features/fastag/components/fastag-filters";
import { FastagLowBalanceButton, FastagSyncButton } from "@/features/fastag/components/fastag-sync-button";
import { FastagActivityControls } from "@/features/fastag/components/fastag-activity-controls";
import { FastagTransactionForm } from "@/features/fastag/components/fastag-transaction-form";
import { FastagTransactionTable } from "@/features/fastag/components/fastag-transaction-table";
import { FastagOtpLoginCard } from "@/features/fastag/components/fastag-otp-login-card";

export default async function FastagPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const tenant = await requireTenant();
  await requirePermission("fastag.view");
  const params = await searchParams;
  const filters = fastagFiltersSchema.parse(params);
  const permissionKeys = await getUserPermissionKeys(tenant.userId);
  const context = { agencyId: tenant.agencyId, userId: tenant.userId, userRole: tenant.userRole, permissions: permissionKeys };
  const canManage = tenant.userRole === "AGENCY_ADMIN" || permissionKeys.includes("fastag.manage");
  const canSync = tenant.userRole === "AGENCY_ADMIN" || permissionKeys.includes("fastag.sync");
  const fastagApiBaseUrl = process.env.HIGHWAY_FASTAG_API_BASE_URL || process.env.FASTAG_API_BASE_URL || "";
  const fastagOtpApiConfigured = Boolean(fastagApiBaseUrl);
  const [summary, accounts, allAccounts, transactions, vehicles] = await Promise.all([getFastagDashboard(context), listFastagAccounts(context, filters), listFastagAccounts(context), listFastagTransactions(context, filters), getVehicleOptions(context)]);
  const accountOptions = allAccounts.map((account) => ({ id: account.id, fastagId: account.fastagId, provider: account.provider, vehicleNumber: account.vehicleNumber, currentBalance: account.currentBalance }));
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <PageHeader eyebrow="Fleet" title="FASTag" description="Manage vehicle FASTag accounts, toll transactions, balances, and low-balance alerts." />
        {canSync ? <div className="flex flex-wrap gap-2"><FastagSyncButton /><FastagLowBalanceButton /></div> : null}
      </div>
      <div className="grid gap-3 md:grid-cols-3"><Metric label="Accounts" value={summary.totalAccounts} /><Metric label="Active balance" value={`₹${summary.balance.toLocaleString("en-IN")}`} /><Metric label="Low balance" value={summary.lowBalance} /></div>
      <FastagFilters params={params} />
      {canSync ? <FastagOtpLoginCard vehicles={vehicles} apiConfigured={fastagOtpApiConfigured} /> : null}
      {canManage ? <div className="grid gap-4 xl:grid-cols-2"><FastagAccountForm vehicles={vehicles} /><FastagTransactionForm accounts={accountOptions} /></div> : null}
      {accounts.length ? <FastagAccountTable accounts={accounts} canManage={canManage} canSync={canSync} /> : <Card className="rounded-xl"><CardContent className="grid min-h-40 place-items-center p-6 text-center text-muted-foreground">No FASTag accounts found. Link a vehicle FASTag account to start tracking balances.</CardContent></Card>}
      <FastagActivityControls accounts={accountOptions} params={params} />
      {transactions.length ? <FastagTransactionTable transactions={transactions} /> : <Card className="rounded-xl"><CardContent className="grid min-h-32 place-items-center p-6 text-center text-muted-foreground">No FASTag transactions recorded yet.</CardContent></Card>}
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string | number }) {
  return <Card className="rounded-xl"><CardContent className="p-4"><p className="text-xs uppercase tracking-[0.12em] text-muted-foreground">{label}</p><p className="mt-2 text-2xl font-semibold">{value}</p></CardContent></Card>;
}
