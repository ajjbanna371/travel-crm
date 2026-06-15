import { PageHeader } from "@/components/layout/page-header";
import { requireSuperAdmin } from "@/lib/current-user";
import { AgencyModuleControl } from "@/features/super-admin/components/agency-module-control";
import { getAgencyById, listAgencies } from "@/features/super-admin/super-admin.service";

export default async function ModuleControlsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requireSuperAdmin();
  const params = await searchParams;
  const agencies = await listAgencies();
  const selectedAgencyId = params.agencyId || agencies[0]?.id;
  const detail = selectedAgencyId ? await getAgencyById(selectedAgencyId) : null;
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Access Control" title="Module Controls" description="Enable or disable SaaS modules per agency. This connects to tenant module checks." />
      <AgencyModuleControl agencies={agencies.map((agency) => ({ id: agency.id, name: agency.name }))} selectedAgencyId={selectedAgencyId} enabledModules={detail?.modules ?? []} />
    </div>
  );
}
