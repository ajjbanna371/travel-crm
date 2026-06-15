import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PackageDetailHero } from "@/features/public-site/components/package-detail-hero";
import { PackageGalleryPublic } from "@/features/public-site/components/package-gallery-public";
import { PackageInclusionsCard } from "@/features/public-site/components/package-inclusions-card";
import { PackageItineraryPublic } from "@/features/public-site/components/package-itinerary-public";
import { PackagePricingCardPublic } from "@/features/public-site/components/package-pricing-card-public";
import { PackageListPublic } from "@/features/public-site/components/package-list-public";
import { WhatsappFloatingButton } from "@/features/public-site/components/whatsapp-floating-button";
import { getPublicAgencyContext, getPublicPackageBySlug, getPublicPackageItinerary, getSimilarPackages } from "@/features/public-site/public.service";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const agency = await getPublicAgencyContext();
  const { slug } = await params;
  const pkg = await getPublicPackageBySlug(agency, slug);
  if (!pkg) return { title: "Package not found" };
  return { title: `${pkg.title} - ${pkg.destination} Tour Package`, description: pkg.shortDescription ?? agency.branding.seoDescription, openGraph: { title: pkg.title, description: pkg.shortDescription ?? "", images: pkg.imageUrl ? [pkg.imageUrl] : [agency.branding.heroImageUrl] } };
}

export default async function PublicPackageDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const agency = await getPublicAgencyContext();
  const { slug } = await params;
  const pkg = await getPublicPackageBySlug(agency, slug);
  if (!pkg) notFound();
  const [days, similar] = await Promise.all([getPublicPackageItinerary(agency, pkg.id), getSimilarPackages(agency, pkg.id)]);
  return <main className="bg-gray-50"><PackageDetailHero pkg={pkg} agency={agency} /><div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 lg:grid-cols-[1fr_340px]"><div className="space-y-10"><PackageGalleryPublic pkg={pkg} /><section className="rounded-2xl border bg-white p-6"><h2 className="font-heading text-2xl font-semibold">Overview</h2><p className="mt-4 whitespace-pre-wrap text-muted-foreground">{pkg.fullDescription || pkg.shortDescription}</p></section><section><h2 className="mb-5 font-heading text-2xl font-semibold">Day-wise itinerary</h2><PackageItineraryPublic days={days} /></section><PackageInclusionsCard inclusions={pkg.inclusions ?? []} exclusions={pkg.exclusions ?? []} /><section className="rounded-2xl border bg-white p-6"><h2 className="font-heading text-2xl font-semibold">Terms & cancellation</h2><div className="mt-4 grid gap-4 md:grid-cols-2"><p className="whitespace-pre-wrap text-sm text-muted-foreground">{pkg.termsAndConditions || "Terms will be shared by our travel expert."}</p><p className="whitespace-pre-wrap text-sm text-muted-foreground">{pkg.cancellationPolicy || "Cancellation policy will be shared by our travel expert."}</p></div></section>{similar.length ? <section><h2 className="mb-5 font-heading text-2xl font-semibold">Similar packages</h2><PackageListPublic packages={similar} /></section> : null}</div><PackagePricingCardPublic pkg={pkg} agency={agency} /></div><WhatsappFloatingButton agency={agency} message={`Hi, I am interested in the ${pkg.title} package.`} /></main>;
}
