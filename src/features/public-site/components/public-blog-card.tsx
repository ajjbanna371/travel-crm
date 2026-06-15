import Image from "next/image";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import type { blogs } from "@/db/schema";

type PublicBlog = typeof blogs.$inferSelect;

export function PublicBlogCard({ blog }: { blog: PublicBlog }) {
  return (
    <Card className="overflow-hidden rounded-2xl">
      <div className="relative aspect-[16/10] bg-muted">
        {blog.bannerImageUrl ? <Image src={blog.bannerImageUrl} alt={blog.title} fill className="object-cover" /> : null}
      </div>
      <CardContent className="space-y-3 p-5">
        {blog.category ? <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#4F46E5]">{blog.category}</p> : null}
        <div>
          <h2 className="font-heading text-xl font-semibold">{blog.title}</h2>
          <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">{stripHtml(blog.metaDescription || blog.description || "")}</p>
        </div>
        <Link className="inline-flex text-sm font-medium text-primary" href={`/blogs/${blog.slug}`}>Read more</Link>
      </CardContent>
    </Card>
  );
}

function stripHtml(html: string) {
  return html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}
