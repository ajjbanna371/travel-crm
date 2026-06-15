import { AgencyBrandingHeader } from "@/features/public-site/components/agency-branding-header";
import { PublicCtaSection } from "@/features/public-site/components/public-cta-section";
import { TestimonialsSection } from "@/features/public-site/components/testimonials-section";
import { getPublicAgencyContext } from "@/features/public-site/public.service";

export default async function ReviewsPage() {
  const agency = await getPublicAgencyContext();
  return <main><AgencyBrandingHeader agency={agency} title="Reviews" description="Traveler stories, ratings, and photo highlights." /><TestimonialsSection agency={agency} /><section className="mx-auto max-w-7xl px-4 py-16"><div className="grid gap-4 md:grid-cols-3">{Array.from({ length: 6 }).map((_, index) => <div key={index} className="grid aspect-[4/3] place-items-center rounded-2xl bg-gray-100 text-muted-foreground">Travel photo placeholder</div>)}</div></section><PublicCtaSection /></main>;
}
