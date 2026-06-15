import { PageHeader } from "@/components/layout/page-header";
import { requireSuperAdmin } from "@/lib/current-user";
import { AgencyTable } from "@/features/super-admin/components/agency-table";
import { listAgencies, listSubscriptionPlans } from "@/features/super-admin/super-admin.service";

export default async function PendingAgenciesPage() {
  await requireSuperAdmin();
  const [agencies, plans] = await Promise.all([listAgencies({ status: "PENDING" }), listSubscriptionPlans()]);
  const planOptions = plans.filter((plan) => plan.isActive).map((plan) => ({ id: plan.id, name: plan.name }));

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="New leads" title="Pending Agency Registrations" description="Review tenant onboarding requests and approve or reject them." />
      <AgencyTable agencies={agencies} plans={planOptions} showApprovalActions />
    </div>
  );
}
