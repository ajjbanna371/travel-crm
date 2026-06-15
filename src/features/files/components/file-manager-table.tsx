import Link from "next/link";
import { FileTypeBadge } from "@/features/files/components/file-type-badge";
import { FileSizeBadge } from "@/features/files/components/file-size-badge";
import { FileAssetRow } from "@/features/files/files.types";

export function FileManagerTable({ files }: { files: FileAssetRow[] }) {
  if (!files.length) return <div className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">No files found.</div>;
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[1100px] text-sm">
        <thead>
          <tr className="border-b text-left text-xs uppercase tracking-[0.12em] text-muted-foreground">
            <th className="p-3">File</th>
            <th>Type</th>
            <th>Visibility</th>
            <th>Size</th>
            <th>Uploaded</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {files.map((file) => (
            <tr key={file.id} className="border-b align-top">
              <td className="p-3">
                <div className="font-medium">{file.fileName}</div>
                <div className="text-xs text-muted-foreground">{file.mimeType}</div>
              </td>
              <td><FileTypeBadge type={file.type} /></td>
              <td className="capitalize">{file.visibility.toLowerCase()}</td>
              <td><FileSizeBadge size={file.size} /></td>
              <td>{file.createdAt.toLocaleString("en-IN")}</td>
              <td className="flex flex-wrap gap-2">
                <Link href={`/agency/files/${file.id}`} className="inline-flex h-9 items-center rounded-lg border px-3 text-sm hover:bg-accent">View</Link>
                <Link href={file.fileUrl} target="_blank" className="inline-flex h-9 items-center rounded-lg border px-3 text-sm hover:bg-accent">Open</Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
