import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AgencyBrandingHeader } from "@/features/public-site/components/agency-branding-header";
import { CrmRichTextViewer } from "@/components/forms/crm-rich-text-editor";
import { PublicCtaSection } from "@/features/public-site/components/public-cta-section";
import { getPublicAgencyContext, getPublicBlogBySlug } from "@/features/public-site/public.service";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const agency = await getPublicAgencyContext();
  if (!agency.branding.showBlogsPage) return { title: "Not found" };
  const { slug } = await params;
  const blog = await getPublicBlogBySlug(agency, slug);
  if (!blog) return { title: "Blog not found" };
  return {
    title: `${blog.metaTitle || blog.title} - ${agency.agencyName}`,
    description: blog.metaDescription || stripHtml(blog.description || "") || agency.branding.seoDescription,
    openGraph: {
      title: blog.metaTitle || blog.title,
      description: blog.metaDescription || stripHtml(blog.description || ""),
      images: blog.bannerImageUrl ? [blog.bannerImageUrl] : [agency.branding.heroImageUrl]
    }
  };
}

export default async function PublicBlogDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const agency = await getPublicAgencyContext();
  if (!agency.branding.showBlogsPage) notFound();
  const { slug } = await params;
  const blog = await getPublicBlogBySlug(agency, slug);
  if (!blog) notFound();
  return (
    <main className="bg-gray-50 pb-16">
      <AgencyBrandingHeader agency={agency} title={blog.title} description={`/${blog.slug}`} />
      <section className="mx-auto grid max-w-5xl gap-6 px-4">
        {blog.bannerImageUrl ? <img src={blog.bannerImageUrl} alt={blog.title} className="aspect-[16/9] w-full rounded-2xl object-cover" /> : null}
        <div className="rounded-2xl border bg-white p-6">
          {blog.category ? <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#4F46E5]">{blog.category}</p> : null}
          <CrmRichTextViewer content={blog.description || ""} />
        </div>
      </section>
      <PublicCtaSection />
    </main>
  );
}

function stripHtml(html: string) {
  return html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}
