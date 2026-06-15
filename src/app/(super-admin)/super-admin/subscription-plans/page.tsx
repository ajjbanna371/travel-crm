import { PageHeader } from "@/components/layout/page-header";
import { requireSuperAdmin } from "@/lib/current-user";
import { SubscriptionPlanForm } from "@/features/super-admin/components/subscription-plan-form";
import { SubscriptionPlanTable } from "@/features/super-admin/components/subscription-plan-table";
import { listSubscriptionPlans } from "@/features/super-admin/super-admin.service";

export default async function SubscriptionPlansPage() {
  await requireSuperAdmin();
  const plans = await listSubscriptionPlans();
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Billing" title="Subscription Plans" description="Manage SaaS plan pricing, limits, module availability, and activation status." />
      <SubscriptionPlanForm />
      <SubscriptionPlanTable plans={plans.map((plan) => ({ ...plan, agencyCount: Number(plan.agencyCount) }))} />
    </div>
  );
}
