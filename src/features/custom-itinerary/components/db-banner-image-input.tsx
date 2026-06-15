"use client";

/* eslint-disable @next/next/no-img-element */

import { ImagePlus, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

const MAX_BANNER_SIZE = 2 * 1024 * 1024;

export function DbBannerImageInput({ value, onChange, name = "coverImageUrl" }: { value: string; onChange: (value: string) => void; name?: string }) {
  function readFile(file: File) {
    if (!file.type.startsWith("image/")) {
      toast.error("Select an image file.");
      return;
    }
    if (file.size > MAX_BANNER_SIZE) {
      toast.error("Banner image must be 2 MB or smaller for DB storage.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => onChange(typeof reader.result === "string" ? reader.result : "");
    reader.onerror = () => toast.error("Could not read image.");
    reader.readAsDataURL(file);
  }

  return (
    <section className="space-y-3 rounded-xl border bg-card p-4">
      <div>
        <Label>Itinerary Banner Image</Label>
        <p className="mt-1 text-xs text-muted-foreground">Stored directly in the itinerary database row.</p>
      </div>
      {value ? <img src={value} alt="" className="h-48 w-full rounded-lg border object-cover" /> : <div className="grid h-48 place-items-center rounded-lg border bg-muted/30 text-sm text-muted-foreground">No banner image selected</div>}
      <input type="hidden" name={name} value={value} />
      <div className="flex flex-wrap gap-2">
        <label className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-lg border bg-card px-3 text-sm font-medium hover:bg-accent">
          <ImagePlus className="h-4 w-4" /> Upload banner
          <input type="file" accept="image/*" className="sr-only" onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) readFile(file);
            event.currentTarget.value = "";
          }} />
        </label>
        {value ? <Button type="button" variant="outline" onClick={() => onChange("")}><X className="h-4 w-4" /> Remove</Button> : null}
      </div>
    </section>
  );
}
