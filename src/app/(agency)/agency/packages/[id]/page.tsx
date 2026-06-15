import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Edit, FileText, IndianRupee, ListTree, ScanSearch } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";
import { getUserPermissionKeys } from "@/features/permissions/permissions.service";
import { PackageBannerUpload } from "@/features/packages/components/package-banner-upload";
import { PackageCategoryBadge } from "@/features/packages/components/package-category-badge";
import { PackageDeleteDialog } from "@/features/packages/components/package-delete-dialog";
import { PackageGalleryManager } from "@/features/packages/components/package-gallery-manager";
import { PackagePricingCard } from "@/features/packages/components/package-pricing-card";
import { PackagePdfDownloadButton } from "@/features/packages/components/package-pdf-download-button";
import { PackagePublishDialog } from "@/features/packages/components/package-publish-dialog";
import { PackageStatusBadge } from "@/features/packages/components/package-status-badge";
import { getPackageById } from "@/features/packages/packages.service";
import { getItinerarySummary } from "@/features/itinerary/itinerary.service";

export default async function PackageDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const tenant = await requireTenant();
  await requirePermission("package.view");
  const { id } = await params;
  const context = { agencyId: tenant.agencyId, userId: tenant.userId, userRole: tenant.userRole, permissions: await getUserPermissionKeys(tenant.userId) };
  const [pkg, itinerarySummary] = await Promise.all([getPackageById(context, id), getItinerarySummary(context, id)]);
  if (!pkg) notFound();
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <PageHeader eyebrow="Package" title={pkg.title} description={`${pkg.destination} · ${pkg.duration}`} />
        <div className="flex flex-wrap gap-2"><Link href={`/agency/packages/${pkg.id}/edit`}><Button><Edit className="h-4 w-4" /> Edit</Button></Link><Link href={`/agency/packages/${pkg.id}/builder`}><Button variant="outline"><ListTree className="h-4 w-4" /> Builder</Button></Link><Link href={`/agency/packages/${pkg.id}/pricing`}><Button variant="outline"><IndianRupee className="h-4 w-4" /> Pricing</Button></Link><Link href={`/agency/packages/${pkg.id}/pdf`}><Button variant="outline"><FileText className="h-4 w-4" /> PDF</Button></Link><Link href={`/agency/packages/${pkg.id}/preview`}><Button variant="outline"><ScanSearch className="h-4 w-4" /> Preview</Button></Link><PackagePdfDownloadButton packageId={pkg.id} /><PackagePublishDialog packageId={pkg.id} status={pkg.status} /><PackageDeleteDialog packageId={pkg.id} /></div>
      </div>
      <div className="grid gap-4 xl:grid-cols-[1fr_320px]">
        <Card className="rounded-xl"><CardHeader className="p-4"><CardTitle className="text-base">Overview</CardTitle></CardHeader><CardContent className="grid gap-3 p-4 pt-0 md:grid-cols-2"><Info label="Destination" value={pkg.destination} /><Info label="Start location" value={pkg.startLocation || "-"} /><Info label="End location" value={pkg.endLocation || "-"} /><Info label="Duration" value={`${pkg.days} days / ${pkg.nights} nights`} /><div><p className="text-xs text-muted-foreground">Category</p><PackageCategoryBadge category={pkg.category} /></div><div><p className="text-xs text-muted-foreground">Status</p><PackageStatusBadge status={pkg.status} /></div><Info label="Featured" value={pkg.isFeatured ? "Yes" : "No"} /><Info label="Bookings" value={pkg.bookingsCount} /><Info label="Revenue" value={`₹${pkg.revenue.toLocaleString("en-IN")}`} /><Info label="Published date" value={pkg.status === "PUBLISHED" ? pkg.updatedAt.toLocaleDateString("en-IN") : "-"} /></CardContent></Card>
        <PackagePricingCard startingPrice={pkg.startingPrice} finalPrice={pkg.finalPrice} discount={pkg.discount} />
      </div>
      <Card className="rounded-xl"><CardHeader className="p-4"><CardTitle className="text-base">Banner</CardTitle></CardHeader><CardContent className="p-4 pt-0"><PackageBannerUpload packageId={pkg.id} bannerImageUrl={pkg.bannerImageUrl} /></CardContent></Card>
      <Card id="gallery" className="rounded-xl"><CardHeader className="p-4"><CardTitle className="text-base">Gallery</CardTitle></CardHeader><CardContent className="p-4 pt-0"><PackageGalleryManager packageId={pkg.id} images={pkg.images} /></CardContent></Card>
      <div className="grid gap-4 xl:grid-cols-2"><TextCard title="Description" text={pkg.fullDescription || pkg.shortDescription || ""} /><ListCard title="Inclusions" rows={pkg.inclusions ?? []} /><ListCard title="Exclusions" rows={pkg.exclusions ?? []} /><TextCard title="Terms and Conditions" text={pkg.termsAndConditions || "Terms not added yet."} /><TextCard title="Cancellation Policy" text={pkg.cancellationPolicy || "Cancellation policy not added yet."} /><ListCard title="Available Dates" rows={pkg.availableDates ?? []} empty="No available dates added yet." /></div>
      <Card className="rounded-xl"><CardContent className="flex flex-col gap-3 p-4 md:flex-row md:items-center md:justify-between"><p className="text-sm text-muted-foreground">{itinerarySummary.totalDays} itinerary days · {itinerarySummary.activitiesCount} activities · {itinerarySummary.hotelNightsCount} hotel nights.</p><div className="flex gap-2"><Link href={`/agency/packages/${pkg.id}/builder`}><Button variant="outline">Open Builder</Button></Link><Link href={`/agency/packages/${pkg.id}/itinerary/preview`}><Button variant="outline">Preview Itinerary</Button></Link></div></CardContent></Card>
    </div>
  );
}

function Info({ label, value }: { label: string; value: React.ReactNode }) {
  return <div><p className="text-xs text-muted-foreground">{label}</p><p className="mt-1 font-medium">{value}</p></div>;
}
function TextCard({ title, text }: { title: string; text: string }) {
  return <Card className="rounded-xl"><CardHeader className="p-4"><CardTitle className="text-base">{title}</CardTitle></CardHeader><CardContent className="p-4 pt-0"><div className="prose prose-sm max-w-none text-muted-foreground" dangerouslySetInnerHTML={{ __html: text }} /></CardContent></Card>;
}
function ListCard({ title, rows, empty }: { title: string; rows: string[]; empty?: string }) {
  return <Card className="rounded-xl"><CardHeader className="p-4"><CardTitle className="text-base">{title}</CardTitle></CardHeader><CardContent className="p-4 pt-0 text-sm text-muted-foreground">{rows.length ? <ul className="space-y-2">{rows.map((row) => <li key={row}>- {row}</li>)}</ul> : empty ?? `${title} not added yet.`}</CardContent></Card>;
}
