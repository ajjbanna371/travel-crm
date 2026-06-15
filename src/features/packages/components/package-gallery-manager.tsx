"use client";

import Image from "next/image";
import { Save, Trash2, Upload } from "lucide-react";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { addPackageGalleryImageUrlsAction, deletePackageImageAction, reorderPackageImagesAction, uploadPackageGalleryImagesAction } from "../packages.actions";
import type { PackageImage } from "../packages.types";

export function PackageGalleryManager({ packageId, images }: { packageId: string; images: PackageImage[] }) {
  const [draft, setDraft] = useState(images.map((image) => ({ id: image.id, sortOrder: image.sortOrder, altText: image.altText ?? "" })));
  const [pending, startTransition] = useTransition();

  function upload(formData: FormData) {
    formData.set("packageId", packageId);
    startTransition(async () => {
      const result = await uploadPackageGalleryImagesAction(formData);
      if (!result.success) toast.error(result.error); else toast.success(result.message);
    });
  }

  return (
    <div className="space-y-4">
      <form className="flex flex-col gap-2 md:flex-row" onSubmit={(event) => { event.preventDefault(); upload(new FormData(event.currentTarget)); }}>
        <Input name="files" type="file" multiple accept="image/jpeg,image/jpg,image/png,image/webp" />
        <Button disabled={pending}><Upload className="h-4 w-4" /> {pending ? "Uploading..." : "Upload images"}</Button>
      </form>
      <form className="grid gap-2 md:grid-cols-[1fr_auto]" onSubmit={(event) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        formData.set("packageId", packageId);
        startTransition(async () => {
          const result = await addPackageGalleryImageUrlsAction(formData);
          if (!result.success) toast.error(result.error); else toast.success(result.message);
        });
      }}>
        <Input name="imageUrls" placeholder="Or paste gallery image URLs, comma-separated" />
        <Button variant="outline" disabled={pending}>Add URLs</Button>
      </form>
      {images.length ? (
        <>
          <div className="grid gap-3 md:grid-cols-3">
            {images.map((image) => {
              const item = draft.find((row) => row.id === image.id) ?? { id: image.id, sortOrder: image.sortOrder, altText: image.altText ?? "" };
              return (
                <div key={image.id} className="rounded-xl border bg-card p-3">
                  <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-muted"><Image src={image.imageUrl} alt={image.altText ?? "Package image"} fill className="object-cover" /></div>
                  <div className="mt-3 grid grid-cols-[90px_1fr] gap-2">
                    <Input type="number" value={item.sortOrder} onChange={(event) => setDraft((rows) => rows.map((row) => row.id === image.id ? { ...row, sortOrder: Number(event.target.value) } : row))} />
                    <Input value={item.altText} placeholder="Alt text" onChange={(event) => setDraft((rows) => rows.map((row) => row.id === image.id ? { ...row, altText: event.target.value } : row))} />
                  </div>
                  <form className="mt-2" action={(formData) => startTransition(async () => {
                    formData.set("packageId", packageId);
                    formData.set("imageId", image.id);
                    const result = await deletePackageImageAction(formData);
                    if (!result.success) toast.error(result.error); else toast.success(result.message);
                  })}>
                    <Button size="sm" variant="outline" disabled={pending}><Trash2 className="h-4 w-4" /> Delete</Button>
                  </form>
                </div>
              );
            })}
          </div>
          <Button variant="outline" disabled={pending} onClick={() => startTransition(async () => {
            const formData = new FormData();
            formData.set("packageId", packageId);
            formData.set("imageOrders", JSON.stringify(draft));
            const result = await reorderPackageImagesAction(formData);
            if (!result.success) toast.error(result.error); else toast.success(result.message);
          })}><Save className="h-4 w-4" /> Save order</Button>
        </>
      ) : <div className="grid min-h-32 place-items-center rounded-xl border bg-card p-6 text-center text-sm text-muted-foreground">Upload beautiful destination images to improve package conversion.</div>}
    </div>
  );
}
