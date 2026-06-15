import { PageHeader } from "@/components/layout/page-header";
import type { ModuleKey } from "@/db/schema";
import { requireSuperAdmin } from "@/lib/current-user";
import { AgencyForm } from "@/features/super-admin/components/agency-form";
import { DEFAULT_AGENCY_MODULES } from "@/features/super-admin/super-admin.constants";
import { listSubscriptionPlans } from "@/features/super-admin/super-admin.service";

export default async function NewAgencyPage({ searchParams }: { searchParams?: Promise<Record<string, string | undefined>> }) {
  await requireSuperAdmin();
  const params = await searchParams;
  const plans = await listSubscriptionPlans();
  const isDemo = params?.template === "demo";
  const demoSuffix = new Date().toISOString().replace(/[-:.TZ]/g, "").slice(0, 14);
  const demoDefaults = isDemo
    ? {
        name: "Demo Travels UI",
        slug: `demo-ui-${demoSuffix}`,
        ownerName: "Aarav Mehta",
        ownerEmail: `owner+${demoSuffix}@demoagency.com`,
        ownerPhone: "+919876543210",
        businessEmail: `hello+${demoSuffix}@demoagency.com`,
        businessPhone: "+911141112222",
        city: "New Delhi",
        state: "Delhi",
        country: "India",
        status: "ACTIVE" as const
      }
    : undefined;
  const demoModules: ModuleKey[] | undefined = isDemo ? [...DEFAULT_AGENCY_MODULES, "BLOG", "GALLERY"] : undefined;
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Agencies" title="Create Agency" description="Create a tenant, admin user, subscription, module access, and audit entry." />
      <AgencyForm plans={plans.map((plan) => ({ id: plan.id, name: plan.name, isActive: plan.isActive }))} defaults={demoDefaults} defaultModules={demoModules} />
    </div>
  );
}
