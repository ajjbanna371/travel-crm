import Link from "next/link";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";
import { getUserPermissionKeys } from "@/features/permissions/permissions.service";
import { BlogTable } from "@/features/blogs/components/blog-table";
import { listBlogs } from "@/features/blogs/blogs.service";

export default async function BlogsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const tenant = await requireTenant();
  await requirePermission("blog.view");
  const params = await searchParams;
  const context = { agencyId: tenant.agencyId, userId: tenant.userId, userRole: tenant.userRole, permissions: await getUserPermissionKeys(tenant.userId) };
  const blogs = await listBlogs(context, params.search);
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <PageHeader eyebrow="Content" title="Blogs" description="Create travel blog posts for the public website." />
        <Link href="/agency/blogs/new"><Button><Plus className="h-4 w-4" /> New Blog</Button></Link>
      </div>
      {blogs.length ? <BlogTable blogs={blogs} /> : <Card className="rounded-xl"><CardContent className="grid min-h-52 place-items-center p-6 text-center"><div><p className="font-medium">Create your first travel blog.</p><Link href="/agency/blogs/new"><Button className="mt-4"><Plus className="h-4 w-4" /> Create Blog</Button></Link></div></CardContent></Card>}
    </div>
  );
}
