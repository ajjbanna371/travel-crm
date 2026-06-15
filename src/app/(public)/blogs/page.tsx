import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AgencyBrandingHeader } from "@/features/public-site/components/agency-branding-header";
import { PublicBlogCard } from "@/features/public-site/components/public-blog-card";
import { PublicCtaSection } from "@/features/public-site/components/public-cta-section";
import { getPublicAgencyContext, listPublicBlogs } from "@/features/public-site/public.service";

export async function generateMetadata(): Promise<Metadata> {
  const agency = await getPublicAgencyContext();
  if (!agency.branding.showBlogsPage) return { title: "Not found" };
  return { title: `Blogs - ${agency.agencyName}`, description: agency.branding.seoDescription };
}

export default async function PublicBlogsPage() {
  const agency = await getPublicAgencyContext();
  if (!agency.branding.showBlogsPage) notFound();
  const blogs = await listPublicBlogs(agency);
  return (
    <main className="bg-gray-50 pb-16">
      <AgencyBrandingHeader agency={agency} title="Blogs" description="Travel stories, destination guides, and trip inspiration." />
      <section className="mx-auto max-w-7xl px-4">
        {blogs.length ? <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">{blogs.map((blog) => <PublicBlogCard key={blog.id} blog={blog} />)}</div> : <div className="rounded-2xl border bg-white p-8 text-sm text-muted-foreground">No blog posts yet.</div>}
      </section>
      <PublicCtaSection />
    </main>
  );
}
