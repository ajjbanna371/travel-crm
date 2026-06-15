import { Building2, Clock, CreditCard, PauseCircle, ShieldAlert, Sparkles, TrendingUp, Wallet } from "lucide-react";
import { GlobalStatsCard } from "./global-stats-card";
import type { DashboardStats } from "../super-admin.types";

function currency(value: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);
}

export function SuperAdminDashboardCards({ stats }: { stats: DashboardStats }) {
  const cards = [
    { title: "Total Agencies", value: stats.totalAgencies, icon: Building2, description: "All tenants on platform" },
    { title: "Active Agencies", value: stats.activeAgencies, icon: Sparkles, description: "Currently operational" },
    { title: "Pending Approvals", value: stats.pendingApprovals, icon: Clock, description: "Awaiting review" },
    { title: "Suspended Agencies", value: stats.suspendedAgencies, icon: ShieldAlert, description: "Access blocked" },
    { title: "Expired Plans", value: stats.expiredPlans, icon: PauseCircle, description: "Need renewal follow-up" },
    { title: "Trial Agencies", value: stats.trialAgencies, icon: CreditCard, description: "Trial subscriptions" },
    { title: "Monthly SaaS Revenue", value: currency(stats.monthlySaasRevenue), icon: TrendingUp, description: "Recurring estimate" },
    { title: "Total Platform Revenue", value: currency(stats.totalPlatformRevenue), icon: Wallet, description: "Paid booking revenue" }
  ];
  return <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">{cards.map((card) => <GlobalStatsCard key={card.title} {...card} />)}</div>;
}
