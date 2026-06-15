import { notFound } from "next/navigation";
import { AgencyBrandingHeader } from "@/features/public-site/components/agency-branding-header";
import { BookingInquiryForm } from "@/features/public-site/components/booking-inquiry-form";
import { getPublicAgencyContext, getPublicPackageBySlug } from "@/features/public-site/public.service";

export default async function PackageBookPage({ params }: { params: Promise<{ slug: string }> }) {
  const agency = await getPublicAgencyContext();
  const { slug } = await params;
  const pkg = await getPublicPackageBySlug(agency, slug);
  if (!pkg) notFound();
  return <main className="bg-gray-50 pb-16"><AgencyBrandingHeader agency={agency} title={`Book ${pkg.title}`} description="Submit your travel details. This creates an inquiry for our travel expert." /><div className="mx-auto max-w-3xl px-4"><BookingInquiryForm pkg={pkg} /></div></main>;
}
