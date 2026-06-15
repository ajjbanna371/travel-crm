import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getTenantContext } from "@/lib/tenant";
import { getAgencyStorageUsage, listFiles } from "@/features/files/files.service";
import { FileManagerTable } from "@/features/files/components/file-manager-table";

export default async function SuperAdminFilesPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const user = await getTenantContext();
  if (!user || user.userRole !== "SUPER_ADMIN") throw new Error("Unauthorized.");
  const params = await searchParams;
  const files = await listFiles(user, {
    agencyId: params.agencyId,
    search: params.search,
    fileType: params.fileType as never,
    visibility: params.visibility as never,
    limit: 50
  });
  const usage = await getAgencyStorageUsage(user, params.agencyId ?? null);
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Platform" title="Files" description="Cross-agency file inventory with ownership-safe visibility." />
      <Card className="rounded-lg">
        <CardHeader className="p-4"><CardTitle className="text-base">Global usage</CardTitle></CardHeader>
        <CardContent className="p-4 pt-0 text-sm text-muted-foreground">{usage.usedMb.toFixed(1)} MB across {usage.fileCount} files</CardContent>
      </Card>
      <Card className="rounded-lg">
        <CardHeader className="p-4"><CardTitle className="text-base">All files</CardTitle></CardHeader>
        <CardContent className="p-4 pt-0"><FileManagerTable files={files} /></CardContent>
      </Card>
    </div>
  );
}
