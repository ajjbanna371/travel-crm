import type { Metadata } from "next";
import { FeaturedDestinations } from "@/features/public-site/components/featured-destinations";
import { FeaturedPackages } from "@/features/public-site/components/featured-packages";
import { HeroSection } from "@/features/public-site/components/hero-section";
import { PublicCtaSection } from "@/features/public-site/components/public-cta-section";
import { PowerfulPlanningSection } from "@/features/public-site/components/powerful-planning-section";
import { TestimonialsSection } from "@/features/public-site/components/testimonials-section";
import { TravelCategorySection } from "@/features/public-site/components/travel-category-section";
import { WhatsappFloatingButton } from "@/features/public-site/components/whatsapp-floating-button";
import { WhyChooseUsSection } from "@/features/public-site/components/why-choose-us-section";
import { getFeaturedPackages, getPopularDestinations, getPublicAgencyContext } from "@/features/public-site/public.service";

export async function generateMetadata(): Promise<Metadata> {
  const agency = await getPublicAgencyContext();
  return { title: agency.branding.seoTitle, description: agency.branding.seoDescription, openGraph: { title: agency.branding.seoTitle, description: agency.branding.seoDescription, images: [agency.branding.heroImageUrl] } };
}

export default async function LandingPage() {
  const agency = await getPublicAgencyContext();
  const [featured, destinations] = await Promise.all([getFeaturedPackages(agency), getPopularDestinations(agency)]);
  return <main><HeroSection agency={agency} /><FeaturedPackages packages={featured} /><FeaturedDestinations destinations={destinations} /><PowerfulPlanningSection /><TravelCategorySection /><WhyChooseUsSection /><TestimonialsSection agency={agency} /><PublicCtaSection /><WhatsappFloatingButton agency={agency} /></main>;
}
