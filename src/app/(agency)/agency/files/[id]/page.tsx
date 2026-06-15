import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireTenant } from "@/lib/tenant";
import { getFileById, getSignedFileUrl } from "@/features/files/files.service";
import { FilePreview } from "@/features/files/components/file-preview";

export default async function AgencyFileDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireTenant();
  const { id } = await params;
  const file = await getFileById(user, id);
  if (!file) return notFound();
  const signed = file.visibility === "PRIVATE" ? await getSignedFileUrl(user, id) : file.fileUrl;
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Files" title={file.fileName} description="File metadata and secure access." />
      <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <FilePreview file={{ ...file, fileUrl: signed }} />
        <Card className="rounded-lg">
          <CardHeader className="p-4"><CardTitle className="text-base">Details</CardTitle></CardHeader>
          <CardContent className="space-y-2 p-4 pt-0 text-sm">
            <p><span className="text-muted-foreground">Type:</span> {file.type}</p>
            <p><span className="text-muted-foreground">MIME:</span> {file.mimeType}</p>
            <p><span className="text-muted-foreground">Visibility:</span> {file.visibility}</p>
            <p><span className="text-muted-foreground">Storage key:</span> {file.storageKey.slice(0, 12)}…</p>
            <p><span className="text-muted-foreground">Related:</span> {file.relatedEntityType ?? "-"}</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
