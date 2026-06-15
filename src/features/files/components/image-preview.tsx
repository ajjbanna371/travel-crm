import Image from "next/image";
import type { FileAssetRow } from "@/features/files/files.types";

export function ImagePreview({ file }: { file: FileAssetRow }) {
  if (!file.mimeType.startsWith("image/")) return null;
  return <div className="relative aspect-[16/9] overflow-hidden rounded-lg border bg-muted"><Image src={file.fileUrl} alt={file.fileName} fill className="object-cover" /></div>;
}

