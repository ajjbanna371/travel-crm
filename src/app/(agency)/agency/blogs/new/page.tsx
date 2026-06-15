import { PageHeader } from "@/components/layout/page-header";
import { requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";
import { BlogForm } from "@/features/blogs/components/blog-form";

export default async function NewBlogPage() {
  await requireTenant();
  await requirePermission("blog.create");
  return <div className="space-y-6"><PageHeader eyebrow="Blogs" title="New Blog" description="Add title, slug, category, banner image, and rich Tiptap description." /><BlogForm /></div>;
}
