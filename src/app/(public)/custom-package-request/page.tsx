import { AgencyBrandingHeader } from "@/features/public-site/components/agency-branding-header";
import { CustomPackageRequestForm } from "@/features/public-site/components/custom-package-request-form";
import { getPublicAgencyContext } from "@/features/public-site/public.service";

export default async function CustomPackageRequestPage() {
  const agency = await getPublicAgencyContext();
  return <main className="bg-gray-50 pb-16"><AgencyBrandingHeader agency={agency} title="Request a custom package" description="Tell us your destination, dates, budget, and preferences." /><div className="mx-auto max-w-4xl px-4"><CustomPackageRequestForm /></div></main>;
}
