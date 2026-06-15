import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";
import { getUserPermissionKeys } from "@/features/permissions/permissions.service";
import { BlogForm } from "@/features/blogs/components/blog-form";
import { getBlogById } from "@/features/blogs/blogs.service";

export default async function EditBlogPage({ params }: { params: Promise<{ id: string }> }) {
  const tenant = await requireTenant();
  await requirePermission("blog.update");
  const { id } = await params;
  const context = { agencyId: tenant.agencyId, userId: tenant.userId, userRole: tenant.userRole, permissions: await getUserPermissionKeys(tenant.userId) };
  const blog = await getBlogById(context, id);
  if (!blog) notFound();
  return <div className="space-y-6"><PageHeader eyebrow="Blogs" title="Edit Blog" description="Update title, slug, category, banner image, and rich description." /><BlogForm blog={blog} /></div>;
}
