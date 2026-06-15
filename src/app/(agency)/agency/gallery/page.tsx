import { PageHeader } from "@/components/layout/page-header";
import { requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";
import { GalleryManager } from "@/features/gallery/components/gallery-manager";
import { listGalleryPhotos } from "@/features/gallery/gallery.service";

export default async function GalleryPage() {
  const tenant = await requireTenant();
  await requirePermission("gallery.view");
  const photos = await listGalleryPhotos(tenant);
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Content" title="Gallery" description="Upload and manage client photos and tour highlights." />
      <GalleryManager photos={photos} />
    </div>
  );
}
