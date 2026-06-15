"use client";

import Image from "next/image";
import { ImageUp, Link as LinkIcon } from "lucide-react";
import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { updatePackageAction, uploadPackageBannerAction } from "../packages.actions";

export function PackageBannerUpload({ packageId, bannerImageUrl }: { packageId: string; bannerImageUrl?: string | null }) {
  const [pending, startTransition] = useTransition();
  return (
    <form className="space-y-3" onSubmit={(event) => {
      event.preventDefault();
      const formData = new FormData(event.currentTarget);
      formData.set("packageId", packageId);
      startTransition(async () => {
        const result = await uploadPackageBannerAction(formData);
        if (!result.success) toast.error(result.error); else toast.success(result.message);
      });
    }}>
      <div className="relative aspect-[16/6] overflow-hidden rounded-xl border bg-muted">
        {bannerImageUrl ? <Image src={bannerImageUrl} alt="Package banner" fill className="object-cover" /> : <div className="grid h-full place-items-center p-6 text-center text-sm text-muted-foreground">Add a banner image to make this package look premium.</div>}
      </div>
      <div className="flex flex-col gap-2 md:flex-row">
        <Input name="file" type="file" accept="image/jpeg,image/jpg,image/png,image/webp" />
        <Button disabled={pending}><ImageUp className="h-4 w-4" /> {pending ? "Uploading..." : "Upload banner"}</Button>
      </div>
      <div className="flex flex-col gap-2 md:flex-row">
        <Input name="bannerImageUrl" placeholder="Or paste banner image URL" defaultValue={bannerImageUrl ?? ""} />
        <Button type="button" variant="outline" disabled={pending} onClick={(event) => {
          const formEl = event.currentTarget.closest("form");
          const input = formEl?.querySelector<HTMLInputElement>('input[name="bannerImageUrl"]');
          startTransition(async () => {
            const data = new FormData();
            data.set("id", packageId);
            data.set("bannerImageUrl", input?.value ?? "");
            const result = await updatePackageAction(data);
            if (!result.success) toast.error(result.error); else toast.success("Banner URL saved.");
          });
        }}><LinkIcon className="h-4 w-4" /> Save URL</Button>
      </div>
    </form>
  );
}
