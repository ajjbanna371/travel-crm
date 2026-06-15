import { notFound } from "next/navigation";
import { Metadata } from "next";
import { getPublicAgencyContext, getPublicPackageBySlug } from "@/features/public-site/public.service";
import { PublicNavbar } from "@/features/public-site/components/public-navbar";
import { PublicFooter } from "@/features/public-site/components/public-footer";
import { CustomizationFormPublic } from "@/features/customizations/components/customization-form-public";
import { listActivePackageAddons } from "@/features/customizations/customizations.service";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const agency = await getPublicAgencyContext();
  const pkg = await getPublicPackageBySlug(agency, slug);
  return { title: pkg ? `Customize ${pkg.title}` : "Customize package", description: pkg?.shortDescription ?? "Request custom changes for a travel package." };
}

export default async function PackageCustomizePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const agency = await getPublicAgencyContext();
  const pkg = await getPublicPackageBySlug(agency, slug);
  if (!pkg) notFound();
  const addons = await listActivePackageAddons(agency.agencyId, pkg.id);
  return (
    <div className="min-h-screen bg-slate-50">
      <PublicNavbar agency={agency} />
      <main className="mx-auto grid max-w-6xl gap-8 px-4 py-10 lg:grid-cols-[0.85fr_1.15fr]">
        <section className="space-y-4">
          <p className="text-sm font-medium text-primary">Package customization</p>
          <h1 className="font-heading text-4xl font-semibold tracking-tight">{pkg.title}</h1>
          <p className="text-lg text-muted-foreground">{pkg.destination} · {pkg.days} days / {pkg.nights} nights · starting ₹{Number(pkg.finalPrice ?? 0).toLocaleString("en-IN")}</p>
          <div className="overflow-hidden rounded-2xl border bg-white shadow-sm"><img src={pkg.imageUrl ?? "/placeholder.svg"} alt={pkg.title} className="h-72 w-full object-cover" /></div>
          <p className="text-muted-foreground">Tell us what you want to change. Our travel expert will review your request, update the price if needed, and contact you on WhatsApp.</p>
        </section>
        <CustomizationFormPublic packageSlug={pkg.slug} addons={addons} />
      </main>
      <PublicFooter agency={agency} />
    </div>
  );
}
