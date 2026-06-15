import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireTenant } from "@/lib/tenant";
import { getAgencyStorageUsage, getStorageUsageByType, listFiles } from "@/features/files/files.service";
import { FileManagerTable } from "@/features/files/components/file-manager-table";
import { FileUsageCard } from "@/features/files/components/file-usage-card";

export default async function AgencyFilesPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const user = await requireTenant();
  const params = await searchParams;
  const files = await listFiles(user, {
    search: params.search,
    fileType: params.fileType as never,
    visibility: params.visibility as never,
    uploadedById: params.uploadedById,
    from: params.from ? new Date(params.from) : undefined,
    to: params.to ? new Date(params.to) : undefined,
    limit: 50
  });
  const usage = await getAgencyStorageUsage(user);
  const limit = null;
  const byType = await getStorageUsageByType(user);
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Files" title="Files" description="Centralized agency file assets with secure ownership, signing, and delete/replace controls." />
      <div className="grid gap-4 md:grid-cols-3">
        <FileUsageCard usedMb={usage.usedMb} limitMb={limit} count={usage.fileCount} />
        {byType.slice(0, 2).map((row) => <Card key={row.type} className="rounded-lg"><CardHeader className="p-4 pb-2"><CardTitle className="text-sm text-muted-foreground">{row.type.replaceAll("_", " ")}</CardTitle></CardHeader><CardContent className="p-4 pt-0"><p className="text-2xl font-semibold">{(row.totalBytes / (1024 * 1024)).toFixed(1)} MB</p></CardContent></Card>)}
      </div>
      <Card className="rounded-lg">
        <CardHeader className="p-4"><CardTitle className="text-base">Recent files</CardTitle></CardHeader>
        <CardContent className="p-4 pt-0"><FileManagerTable files={files} /></CardContent>
      </Card>
    </div>
  );
}
