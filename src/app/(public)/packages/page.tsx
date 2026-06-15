import type { Metadata } from "next";
import { AgencyBrandingHeader } from "@/features/public-site/components/agency-branding-header";
import { PackageFiltersPublic } from "@/features/public-site/components/package-filters-public";
import { PackageListPublic } from "@/features/public-site/components/package-list-public";
import { WhatsappFloatingButton } from "@/features/public-site/components/whatsapp-floating-button";
import { publicPackageFiltersSchema } from "@/features/public-site/public.schema";
import { getPopularDestinations, getPublicAgencyContext, listPublicPackages } from "@/features/public-site/public.service";

export async function generateMetadata(): Promise<Metadata> {
  const agency = await getPublicAgencyContext();
  return { title: `Packages - ${agency.agencyName}`, description: agency.branding.seoDescription };
}

export default async function PublicPackagesPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const agency = await getPublicAgencyContext();
  const params = await searchParams;
  const filters = publicPackageFiltersSchema.parse(params);
  const [result, destinations] = await Promise.all([listPublicPackages(agency, filters), getPopularDestinations(agency)]);
  return <main className="bg-gray-50 pb-16"><AgencyBrandingHeader agency={agency} title="Travel packages" description="Browse published trips, compare durations and pricing, then send an inquiry." /><div className="mx-auto max-w-7xl space-y-6 px-4"><PackageFiltersPublic params={params} destinations={destinations.map((item) => item.destination)} /><PackageListPublic packages={result.rows} /><p className="text-sm text-muted-foreground">Showing page {result.page} · {result.total} packages</p></div><WhatsappFloatingButton agency={agency} /></main>;
}
