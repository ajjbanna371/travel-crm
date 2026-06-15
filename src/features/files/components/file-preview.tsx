import Link from "next/link";
import { FileText, Image as ImageIcon, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { FileAssetRow } from "@/features/files/files.types";

export function FilePreview({ file }: { file: FileAssetRow }) {
  const isImage = file.mimeType.startsWith("image/");
  return (
    <Card className="rounded-lg">
      <CardContent className="space-y-3 p-4">
        <div className="flex items-center gap-3">
          {isImage ? <ImageIcon className="h-5 w-5" /> : <FileText className="h-5 w-5" />}
          <div className="min-w-0">
            <p className="truncate font-medium">{file.fileName}</p>
            <p className="text-xs text-muted-foreground">{file.mimeType}</p>
          </div>
        </div>
        <div className="rounded-lg border bg-muted/40 p-3 text-sm text-muted-foreground">
          {isImage ? <img src={file.fileUrl} alt={file.fileName} className="max-h-72 w-full rounded-md object-contain" /> : <Link href={file.fileUrl} target="_blank" className="inline-flex items-center gap-2 text-primary"><Download className="h-4 w-4" />Open file</Link>}
        </div>
      </CardContent>
    </Card>
  );
}

