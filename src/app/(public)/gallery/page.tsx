import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import { AgencyBrandingHeader } from "@/features/public-site/components/agency-branding-header";
import { PublicCtaSection } from "@/features/public-site/components/public-cta-section";
import { getPublicAgencyContext, listPublicGalleryPhotos } from "@/features/public-site/public.service";

export async function generateMetadata(): Promise<Metadata> {
  const agency = await getPublicAgencyContext();
  if (!agency.branding.showGalleryPage) return { title: "Not found" };
  return { title: `Gallery - ${agency.agencyName}`, description: agency.branding.seoDescription };
}

export default async function PublicGalleryPage() {
  const agency = await getPublicAgencyContext();
  if (!agency.branding.showGalleryPage) notFound();
  const photos = await listPublicGalleryPhotos(agency);
  return (
    <main className="bg-gray-50 pb-16">
      <AgencyBrandingHeader agency={agency} title="Gallery" description="Client memories and tour highlights." />
      <section className="mx-auto max-w-7xl px-4">
        {photos.length ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {photos.map((photo) => (
              <div key={photo.id} className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-muted">
                <Image src={photo.fileUrl} alt={photo.fileName} fill className="object-cover" />
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border bg-white p-8 text-sm text-muted-foreground">No gallery images yet.</div>
        )}
      </section>
      <PublicCtaSection />
    </main>
  );
}
