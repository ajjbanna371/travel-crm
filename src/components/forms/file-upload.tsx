import { UploadCloud } from "lucide-react";

export function FileUpload() {
  return (
    <label className="flex min-h-36 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed bg-card p-6 text-center transition hover:border-primary hover:bg-secondary/40">
      <UploadCloud className="h-8 w-8 text-primary" />
      <span className="mt-3 text-sm font-semibold">Upload files</span>
      <span className="mt-1 text-xs text-muted-foreground">PDF, image, CSV up to 10 MB</span>
      <input type="file" className="sr-only" />
    </label>
  );
}
