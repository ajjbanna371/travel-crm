import Link from "next/link";
import { notFound } from "next/navigation";
import { Edit } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";
import { getUserPermissionKeys } from "@/features/permissions/permissions.service";
import { PackagePreviewCard } from "@/features/packages/components/package-preview-card";
import { getPackageById } from "@/features/packages/packages.service";
import { getPackageItinerary } from "@/features/itinerary/itinerary.service";

export default async function PackagePreviewPage({ params }: { params: Promise<{ id: string }> }) {
  const tenant = await requireTenant();
  await requirePermission("package.view");
  const { id } = await params;
  const context = { agencyId: tenant.agencyId, userId: tenant.userId, userRole: tenant.userRole, permissions: await getUserPermissionKeys(tenant.userId) };
  const [pkg, itinerary] = await Promise.all([getPackageById(context, id), getPackageItinerary(context, id)]);
  if (!pkg) notFound();
  return <div className="space-y-6"><div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between"><PageHeader eyebrow="Preview" title={pkg.title} description="Public-style package preview. This does not require the package to be published." /><Link href={`/agency/packages/${pkg.id}/edit`}><Button variant="outline"><Edit className="h-4 w-4" /> Edit</Button></Link></div><PackagePreviewCard pkg={pkg} itineraryDays={itinerary.days} /></div>;
}
