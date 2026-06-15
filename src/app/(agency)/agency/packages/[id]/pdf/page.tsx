import Link from "next/link";
import { notFound } from "next/navigation";
import { Edit } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";
import { getUserPermissionKeys } from "@/features/permissions/permissions.service";
import { getItinerarySummary } from "@/features/itinerary/itinerary.service";
import { PackagePdfDownloadButton } from "@/features/packages/components/package-pdf-download-button";
import { getPackageById } from "@/features/packages/packages.service";

export default async function PackagePdfPage({ params }: { params: Promise<{ id: string }> }) {
  const tenant = await requireTenant();
  await requirePermission("package.view");
  const { id } = await params;
  const context = { agencyId: tenant.agencyId, userId: tenant.userId, userRole: tenant.userRole, permissions: await getUserPermissionKeys(tenant.userId) };
  const [pkg, summary] = await Promise.all([getPackageById(context, id), getItinerarySummary(context, id)]);
  if (!pkg) notFound();
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <PageHeader eyebrow="Package PDF" title={pkg.title} description="Download a package PDF with summary, pricing, media, and day-wise itinerary." />
        <div className="flex gap-2"><Link href={`/agency/packages/${pkg.id}/builder`}><Button variant="outline"><Edit className="h-4 w-4" /> Edit builder</Button></Link><PackagePdfDownloadButton packageId={pkg.id} /></div>
      </div>
      <Card className="rounded-xl">
        <CardHeader className="p-4"><CardTitle className="text-base">PDF Contents</CardTitle></CardHeader>
        <CardContent className="grid gap-3 p-4 pt-0 text-sm text-muted-foreground md:grid-cols-2">
          <Info label="Destination" value={pkg.destination} />
          <Info label="Duration" value={`${pkg.days} days / ${pkg.nights} nights`} />
          <Info label="Start location" value={pkg.startLocation || "-"} />
          <Info label="End location" value={pkg.endLocation || "-"} />
          <Info label="Itinerary days" value={summary.totalDays} />
          <Info label="Activities" value={summary.activitiesCount} />
        </CardContent>
      </Card>
    </div>
  );
}

function Info({ label, value }: { label: string; value: React.ReactNode }) {
  return <div><p className="text-xs text-muted-foreground">{label}</p><p className="mt-1 font-medium text-foreground">{value}</p></div>;
}
