import Link from "next/link";
import { ArrowRight, Clock3, Eye, Layers3, Pencil, Plus, Save } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";
import { getUserPermissionKeys } from "@/features/permissions/permissions.service";
import { ItineraryTemplateTable } from "@/features/itinerary/components/itinerary-template-table";
import { getItineraryPackageOptions, listItineraryTemplates } from "@/features/itinerary/itinerary.service";

export default async function ItinerariesPage() {
  const tenant = await requireTenant();
  await requirePermission("itinerary.view");
  const context = { agencyId: tenant.agencyId, userId: tenant.userId, userRole: tenant.userRole, permissions: await getUserPermissionKeys(tenant.userId) };
  const [templates, packages] = await Promise.all([
    listItineraryTemplates(context),
    getItineraryPackageOptions(context)
  ]);
  const canManageTemplates = context.permissions.includes("*") || context.permissions.includes("itinerary.template");

  const rows = templates.map((template) => ({
    id: template.id,
    name: template.name,
    description: template.description,
    sourcePackageTitle: template.sourcePackageTitle,
    daysCount: Array.isArray((template.data as { days?: unknown[] }).days) ? (template.data as { days: unknown[] }).days.length : 0,
    createdAt: template.createdAt
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <PageHeader eyebrow="Travel" title="Itineraries" description="Reusable itinerary templates and package itinerary builder entry points." />
        <div className="flex flex-wrap gap-2">
          <Link href="/agency/packages">
            <Button variant="outline"><Layers3 className="h-4 w-4" /> Packages</Button>
          </Link>
          <Link href="/agency/custom-itineraries">
            <Button variant="outline"><Pencil className="h-4 w-4" /> Custom itineraries</Button>
          </Link>
          {canManageTemplates ? (
            <Link href="/agency/packages">
              <Button><Plus className="h-4 w-4" /> Build from package</Button>
            </Link>
          ) : null}
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        <Metric label="Templates" value={templates.length} tone="info" />
        <Metric label="Packages" value={packages.length} tone="success" />
        <Metric label="Reusable days" value={rows.reduce((sum, row) => sum + row.daysCount, 0)} tone="warning" />
      </div>

      {rows.length ? (
        canManageTemplates ? (
          <ItineraryTemplateTable templates={rows} packages={packages} />
        ) : (
          <div className="grid gap-4 xl:grid-cols-2">
            {rows.map((template) => (
              <Card key={template.id} className="rounded-xl">
                <CardHeader className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <CardTitle className="text-lg">{template.name}</CardTitle>
                      <p className="mt-1 text-sm text-muted-foreground">{template.description || "No description"}</p>
                    </div>
                    <StatusBadge tone="info"><Save className="h-3 w-3" /></StatusBadge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3 p-4 pt-0 text-sm">
                  <Row label="Source package" value={template.sourcePackageTitle || "-"} />
                  <Row label="Days" value={template.daysCount} />
                  <Row label="Created" value={template.createdAt.toLocaleDateString("en-IN")} />
                  <div className="flex gap-2">
                    <Link href="/agency/packages">
                      <Button size="sm" variant="outline"><Eye className="h-4 w-4" /> Browse packages</Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )
      ) : (
        <Card className="rounded-xl">
          <CardContent className="grid min-h-52 place-items-center p-6 text-center text-muted-foreground">
            <div className="space-y-3">
              <p className="font-medium">No itinerary templates yet</p>
              <p className="text-sm">Open a package itinerary and save it as a template to reuse it later.</p>
              <div className="flex flex-wrap justify-center gap-2">
                <Link href="/agency/packages">
                  <Button><ArrowRight className="h-4 w-4" /> Open packages</Button>
                </Link>
                <Link href="/agency/custom-itineraries">
                  <Button variant="outline">Custom itineraries</Button>
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function Metric({ label, value, tone = "neutral" }: { label: string; value: number; tone?: "neutral" | "success" | "warning" | "info" | "danger" }) {
  return (
    <Card className="rounded-xl">
      <CardContent className="p-4">
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs uppercase tracking-[0.12em] text-muted-foreground">{label}</p>
          <StatusBadge tone={tone}><Clock3 className="h-3 w-3" /></StatusBadge>
        </div>
        <p className="mt-3 text-2xl font-semibold">{value}</p>
      </CardContent>
    </Card>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return <div className="flex items-center justify-between gap-3"><span className="text-muted-foreground">{label}</span><span className="font-medium">{value}</span></div>;
}
