"use client";

/* eslint-disable @next/next/no-img-element */

import { ImagePlus, Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CrmRichTextEditor } from "@/components/forms/crm-rich-text-editor";
import type { CustomItineraryDetailedDay, CustomItineraryDetailedSection } from "../custom-itinerary.types";
import { DbBannerImageInput } from "./db-banner-image-input";

const MAX_DETAIL_IMAGE_SIZE = 2 * 1024 * 1024;

function uid() {
  return globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2);
}

function dayLabel(dayNumber: number) {
  return `DAY ${String(dayNumber).padStart(2, "0")}`;
}

function blankDetailedDay(dayNumber: number): CustomItineraryDetailedDay {
  return {
    id: uid(),
    dayNumber,
    label: dayLabel(dayNumber),
    title: "",
    descriptionHtml: "",
    images: []
  };
}

function readImage(file: File, onReady: (value: string) => void) {
  if (!file.type.startsWith("image/")) {
    toast.error("Select an image file.");
    return;
  }
  if (file.size > MAX_DETAIL_IMAGE_SIZE) {
    toast.error("Each detail image must be 2 MB or smaller.");
    return;
  }
  const reader = new FileReader();
  reader.onload = () => onReady(typeof reader.result === "string" ? reader.result : "");
  reader.onerror = () => toast.error("Could not read image.");
  reader.readAsDataURL(file);
}

export function DetailedItineraryEditor({ value, onChange }: { value: CustomItineraryDetailedSection; onChange: (value: CustomItineraryDetailedSection) => void }) {
  const section = {
    heading: value.heading || "Detailed Itinerary for Rajasthan Forts and Palaces Tour",
    bannerImage: value.bannerImage || "",
    days: value.days || []
  };

  function replaceDays(days: CustomItineraryDetailedDay[]) {
    onChange({
      ...section,
      days: days.map((day, index) => ({
        ...day,
        dayNumber: index + 1,
        label: day.label || dayLabel(index + 1)
      }))
    });
  }

  function updateDay(dayId: string, patch: Partial<CustomItineraryDetailedDay>) {
    replaceDays(section.days.map((day) => day.id === dayId ? { ...day, ...patch } : day));
  }

  return (
    <section className="space-y-4 rounded-xl border bg-card p-4">
      <div className="space-y-2 text-center">
        <Label>Detailed itinerary heading</Label>
        <Input className="mx-auto max-w-3xl text-center text-lg font-semibold" value={section.heading} onChange={(event) => onChange({ ...section, heading: event.target.value })} />
      </div>
      <DbBannerImageInput value={section.bannerImage} onChange={(bannerImage) => onChange({ ...section, bannerImage })} name="detailedBannerImage" />
      <div className="flex justify-end">
        <Button type="button" variant="outline" onClick={() => replaceDays([...section.days, blankDetailedDay(section.days.length + 1)])}><Plus className="h-4 w-4" /> Add day</Button>
      </div>
      <div className="space-y-5">
        {section.days.map((day) => (
          <article key={day.id} className="grid gap-4 rounded-xl border p-4 lg:grid-cols-[140px_1fr]">
            <div className="space-y-3">
              <Input className="bg-orange-500 text-center font-semibold text-white" value={day.label} onChange={(event) => updateDay(day.id, { label: event.target.value })} placeholder="DAY 01" />
              <Button type="button" variant="outline" size="sm" onClick={() => replaceDays(section.days.filter((item) => item.id !== day.id))}><Trash2 className="h-4 w-4" /> Remove</Button>
            </div>
            <div className="space-y-4">
              <Label>Day title</Label>
              <Input value={day.title} onChange={(event) => updateDay(day.id, { title: event.target.value })} placeholder="Arrive Delhi" />
              <Label>Day description</Label>
              <CrmRichTextEditor rows={8} value={day.descriptionHtml} onChange={(event) => updateDay(day.id, { descriptionHtml: event.target.value })} placeholder="Write detailed itinerary, hotel notes, meals, transfers, sightseeing..." />
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <Label>Day description images</Label>
                  <label className="inline-flex h-9 cursor-pointer items-center justify-center gap-2 rounded-lg border bg-card px-3 text-sm font-medium hover:bg-accent">
                    <ImagePlus className="h-4 w-4" /> Add image
                    <input type="file" accept="image/*" className="sr-only" onChange={(event) => {
                      const file = event.target.files?.[0];
                      if (file) readImage(file, (image) => updateDay(day.id, { images: [...day.images, image] }));
                      event.currentTarget.value = "";
                    }} />
                  </label>
                </div>
                {day.images.length ? (
                  <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
                    {day.images.map((image, index) => (
                      <div key={`${day.id}-${index}`} className="relative overflow-hidden rounded-lg border">
                        <img src={image} alt="" className="h-32 w-full object-cover" />
                        <Button type="button" variant="danger" size="icon" className="absolute right-2 top-2 h-8 w-8" onClick={() => updateDay(day.id, { images: day.images.filter((_, imageIndex) => imageIndex !== index) })} aria-label="Remove image"><X className="h-4 w-4" /></Button>
                      </div>
                    ))}
                  </div>
                ) : <div className="grid h-24 place-items-center rounded-lg border bg-muted/30 text-sm text-muted-foreground">No images for this day</div>}
              </div>
            </div>
          </article>
        ))}
        {section.days.length === 0 ? <div className="grid min-h-40 place-items-center rounded-xl border bg-muted/30 text-center text-muted-foreground">Add detailed itinerary days.</div> : null}
      </div>
    </section>
  );
}
