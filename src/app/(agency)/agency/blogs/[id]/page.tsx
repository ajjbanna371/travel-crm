import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Edit } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";
import { getUserPermissionKeys } from "@/features/permissions/permissions.service";
import { BlogDeleteButton } from "@/features/blogs/components/blog-delete-button";
import { CrmRichTextViewer } from "@/components/forms/crm-rich-text-editor";
import { getBlogById } from "@/features/blogs/blogs.service";

export default async function BlogDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const tenant = await requireTenant();
  await requirePermission("blog.view");
  const { id } = await params;
  const context = { agencyId: tenant.agencyId, userId: tenant.userId, userRole: tenant.userRole, permissions: await getUserPermissionKeys(tenant.userId) };
  const blog = await getBlogById(context, id);
  if (!blog) notFound();
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <PageHeader eyebrow="Blog" title={blog.title} description={`/${blog.slug}`} />
        <div className="flex flex-wrap gap-2"><Link href={`/agency/blogs/${blog.id}/edit`}><Button variant="outline"><Edit className="h-4 w-4" /> Edit</Button></Link><BlogDeleteButton blogId={blog.id} /></div>
      </div>
      <Card className="overflow-hidden rounded-xl">
        <div className="relative min-h-[280px] bg-muted">{blog.bannerImageUrl ? <Image src={blog.bannerImageUrl} alt={blog.title} fill className="object-cover" /> : <div className="grid h-[280px] place-items-center text-muted-foreground">No banner image added.</div>}</div>
        <CardHeader className="p-5">
          <CardTitle>{blog.title}</CardTitle>
          {blog.category ? <p className="mt-2 text-sm text-muted-foreground">{blog.category}</p> : null}
          {(blog.metaTitle || blog.metaDescription) ? (
            <div className="mt-3 space-y-1 rounded-lg border bg-muted/30 p-3 text-sm">
              {blog.metaTitle ? <p><span className="font-medium text-foreground">Meta title:</span> <span className="text-muted-foreground">{blog.metaTitle}</span></p> : null}
              {blog.metaDescription ? <p><span className="font-medium text-foreground">Meta description:</span> <span className="text-muted-foreground">{blog.metaDescription}</span></p> : null}
            </div>
          ) : null}
        </CardHeader>
        <CardContent className="p-5 pt-0">
          <CrmRichTextViewer content={blog.description || ""} />
        </CardContent>
      </Card>
    </div>
  );
}
