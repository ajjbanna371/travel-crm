import { PageHeader } from "@/components/layout/page-header";
import { requireTenant } from "@/lib/tenant";
import { getAgencyById } from "@/features/super-admin/super-admin.service";
import { AgencySettingsForm } from "@/features/agency-settings/agency-settings-form";
import { getAgencyProfileCompletion } from "@/features/agency-settings/agency-profile-completion";
import { getAgencyBankAccounts } from "@/features/agency-settings/agency-bank-accounts.service";
import { AgencyBankAccountsManager } from "@/features/agency-settings/agency-bank-accounts-manager";

export default async function AgencySettingsPage() {
  const tenant = await requireTenant();
  if (tenant.userRole !== "AGENCY_ADMIN") {
    throw new Error("Only the agency owner can update agency details.");
  }
  const detail = await getAgencyById(tenant.agencyId);
  if (!detail) throw new Error("Agency not found.");
  const bankAccounts = await getAgencyBankAccounts(tenant.agencyId);

  const agency = detail.agency;
  const completion = getAgencyProfileCompletion(agency);

  return (
    <section className="space-y-6">
      <PageHeader eyebrow="Workspace" title="Complete Agency Profile" description="Submit your company identity, contact channels, tax details, logo, and office address." />
      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <AgencySettingsForm
          agency={{
            name: agency.name,
            ownerName: agency.ownerName,
            ownerEmail: agency.ownerEmail ?? null,
            ownerPhone: agency.ownerPhone ?? null,
            businessEmail: agency.businessEmail ?? null,
            businessPhone: agency.businessPhone ?? null,
            websiteUrl: agency.websiteUrl ?? null,
            whatsappNumber: agency.whatsappNumber ?? null,
            gstNumber: agency.gstNumber ?? null,
            panNumber: agency.panNumber ?? null,
            address: agency.address ?? null,
            city: agency.city ?? null,
            state: agency.state ?? null,
            country: agency.country ?? null,
            logoUrl: agency.logoUrl ?? null
          }}
        />
        <aside className="space-y-4 rounded-lg border bg-card p-5">
          <div>
            <h2 className="text-base font-semibold">Current profile</h2>
            <p className="mt-1 text-sm text-muted-foreground">{completion.isComplete ? "Your profile is complete." : `${completion.missingFields.length} required fields still need attention.`}</p>
          </div>
          {!completion.isComplete ? (
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
              <p className="font-medium">Missing required details</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {completion.missingFields.map((field) => <span key={field.key} className="rounded-full bg-white px-2.5 py-1 text-xs font-medium">{field.label}</span>)}
              </div>
            </div>
          ) : null}
          <div className="space-y-3 text-sm">
            {agency.logoUrl ? (
              <div className="overflow-hidden rounded-xl border bg-white">
                <img src={agency.logoUrl} alt={agency.name} className="h-40 w-full object-contain p-4" />
              </div>
            ) : (
              <div className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">No logo uploaded yet.</div>
            )}
            <Row label="Agency name" value={agency.name} />
            <Row label="Owner name" value={agency.ownerName || "-"} />
            <Row label="Owner gmail" value={agency.ownerEmail || "-"} />
            <Row label="Owner phone" value={agency.ownerPhone || "-"} />
            <Row label="Business mail" value={agency.businessEmail || "-"} />
            <Row label="Contact number" value={agency.businessPhone || "-"} />
            <Row label="Agency website" value={agency.websiteUrl || "-"} />
            <Row label="Agency WhatsApp" value={agency.whatsappNumber || "-"} />
            <Row label="GST number" value={agency.gstNumber || "-"} />
            <Row label="Company PAN" value={agency.panNumber || "-"} />
            <Row label="City" value={agency.city || "-"} />
            <Row label="State" value={agency.state || "-"} />
            <Row label="Country" value={agency.country || "-"} />
            <Row label="Office address" value={agency.address || "-"} />
          </div>
        </aside>
      </div>
      <AgencyBankAccountsManager accounts={bankAccounts} />
    </section>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b pb-3 last:border-b-0 last:pb-0">
      <span className="text-muted-foreground">{label}</span>
      <span className="max-w-[65%] text-right font-medium">{value}</span>
    </div>
  );
}
