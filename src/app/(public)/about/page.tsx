import Link from "next/link";
import { AgencyBrandingHeader } from "@/features/public-site/components/agency-branding-header";
import { PublicCtaSection } from "@/features/public-site/components/public-cta-section";
import { WhyChooseUsSection } from "@/features/public-site/components/why-choose-us-section";
import { Button } from "@/components/ui/button";
import { getPublicAgencyContext } from "@/features/public-site/public.service";

export default async function AboutPage() {
  const agency = await getPublicAgencyContext();
  return <main className="bg-gray-50"><AgencyBrandingHeader agency={agency} title={`About ${agency.agencyName}`} description={agency.branding.aboutContent} /><section className="mx-auto grid max-w-7xl gap-6 px-4 py-12 md:grid-cols-3"><Card label="Packages" value="Curated" /><Card label="Support" value="WhatsApp-first" /><Card label="Itineraries" value="Custom-built" /></section><WhyChooseUsSection /><section className="mx-auto max-w-7xl px-4 pb-16"><div className="rounded-2xl border bg-white p-6"><h2 className="font-heading text-2xl font-semibold">Our services</h2><p className="mt-4 text-muted-foreground">We plan leisure holidays, family trips, honeymoon packages, weekend escapes, religious tours, corporate retreats, and custom itineraries.</p><Link href="/custom-package-request"><Button className="mt-5">Plan a trip</Button></Link></div></section><PublicCtaSection /></main>;
}
function Card({ label, value }: { label: string; value: string }) { return <div className="rounded-2xl border bg-white p-6 shadow-sm"><p className="text-sm text-muted-foreground">{label}</p><p className="mt-2 text-2xl font-semibold">{value}</p></div>; }
