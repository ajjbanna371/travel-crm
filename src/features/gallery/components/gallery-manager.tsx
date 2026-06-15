"use client";

import Image from "next/image";
import { useRef, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { deleteGalleryPhotoAction, uploadGalleryPhotosAction } from "../gallery.actions";
import type { FileAssetRow } from "@/features/files/files.types";

export function GalleryManager({ photos }: { photos: FileAssetRow[] }) {
  const [pending, startTransition] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);

  function upload(formData: FormData) {
    startTransition(async () => {
      const result = await uploadGalleryPhotosAction(formData);
      if (!result.success) {
        toast.error("error" in result ? result.error : "Something went wrong.");
        return;
      }
      toast.success("message" in result ? result.message : "Gallery photos uploaded.");
      if (inputRef.current) inputRef.current.value = "";
    });
  }

  function deletePhoto(fileId: string) {
    startTransition(async () => {
      const formData = new FormData();
      formData.set("fileId", fileId);
      const result = await deleteGalleryPhotoAction(formData);
      if (!result.success) {
        toast.error("error" in result ? result.error : "Something went wrong.");
        return;
      }
      toast.success("message" in result ? result.message : "Gallery photo deleted.");
    });
  }

  return (
    <div className="space-y-6">
      <Card className="rounded-xl">
        <CardHeader className="p-4">
          <CardTitle className="text-base">Upload Photos</CardTitle>
        </CardHeader>
        <CardContent className="p-4 pt-0">
          <form
            className="flex flex-col gap-3 md:flex-row md:items-center"
            action={(formData) => upload(formData)}
          >
            <Input ref={inputRef} name="files" type="file" multiple accept="image/jpeg,image/jpg,image/png,image/webp" className="md:max-w-md" />
            <Button disabled={pending} type="submit">
              {pending ? "Uploading..." : "Upload gallery photos"}
            </Button>
          </form>
          <p className="mt-2 text-sm text-muted-foreground">Add client photos, trip moments, destination shots, and tour highlights.</p>
        </CardContent>
      </Card>

      {photos.length ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {photos.map((photo) => (
            <Card key={photo.id} className="overflow-hidden rounded-xl">
              <div className="relative aspect-[4/3] bg-muted">
                <Image src={photo.fileUrl} alt={photo.fileName} fill className="object-cover" />
              </div>
              <CardContent className="space-y-3 p-4">
                <div>
                  <p className="truncate text-sm font-medium">{photo.fileName}</p>
                  <p className="text-xs text-muted-foreground">{photo.createdAt.toLocaleString("en-IN")}</p>
                </div>
                <div className="flex gap-2">
                  <Button asChild variant="outline" className="flex-1">
                    <a href={photo.fileUrl} target="_blank" rel="noreferrer">Open</a>
                  </Button>
                  <Button type="button" variant="outline" className="flex-1" disabled={pending} onClick={() => deletePhoto(photo.id)}>
                    Delete
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
          No gallery photos yet. Upload the first client or tour image.
        </div>
      )}
    </div>
  );
}
