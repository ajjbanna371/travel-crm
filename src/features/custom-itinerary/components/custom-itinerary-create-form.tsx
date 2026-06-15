"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Save } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { CustomItineraryContentSection, CustomItineraryDetailedSection, CustomItineraryHighlight, CustomItineraryHotelsSection } from "../custom-itinerary.types";
import { createCustomItineraryAction } from "../custom-itinerary.actions";
import { CustomContentSectionsEditor, defaultContentSections } from "./custom-content-sections-editor";
import { DbBannerImageInput } from "./db-banner-image-input";
import { DetailedItineraryEditor } from "./detailed-itinerary-editor";
import { HotelsOfferedEditor } from "./hotels-offered-editor";
import { TourHighlightsEditor } from "./tour-highlights-editor";

export function CustomItineraryCreateForm() {
  const router = useRouter();
  const [bannerImage, setBannerImage] = useState("");
  const [tourHighlights, setTourHighlights] = useState<CustomItineraryHighlight[]>([]);
  const [detailedItinerary, setDetailedItinerary] = useState<CustomItineraryDetailedSection>({
    heading: "Detailed Itinerary for Rajasthan Forts and Palaces Tour",
    bannerImage: "",
    days: []
  });
  const [hotelsOffered, setHotelsOffered] = useState<CustomItineraryHotelsSection>({ heading: "Hotels Offered", rows: [] });
  const [contentSections, setContentSections] = useState<CustomItineraryContentSection[]>(defaultContentSections);
  const [pending, startTransition] = useTransition();
  const completeHighlights = tourHighlights.filter((highlight) => highlight.city.trim() && highlight.placesToVisit.trim());
  const completeHotels = {
    ...hotelsOffered,
    rows: hotelsOffered.rows.filter((row) => row.city.trim() || row.basic3Star.trim() || row.threeStar.trim() || row.basic4Star.trim() || row.fourStar.trim())
  };

  return (
    <form
      className="space-y-5 rounded-xl border bg-card p-5"
      action={(formData) => startTransition(async () => {
        const result = await createCustomItineraryAction(formData);
        if (!result.success || !result.data) {
          toast.error(result.error);
          return;
        }
        toast.success(result.message);
        router.push(`/agency/custom-itineraries/${result.data.id}`);
      })}
    >
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Title"><Input name="title" required placeholder="North India private tour" /></Field>
        <Field label="Slug"><Input name="slug" placeholder="north-india-private-tour" /></Field>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Category"><Input name="category" placeholder="Heritage Tour" /></Field>
        <Field label="Duration"><Input name="duration" placeholder="20 Nights & 21 Days" /></Field>
      </div>
      <DbBannerImageInput value={bannerImage} onChange={setBannerImage} />
      <Field label="Destination Covered">
        <Textarea name="destinationCovered" placeholder="Delhi - Neemrana - Bharatpur - Jaipur - Ranthambore - Bundi - Chittorgarh - Devgarh - Udaipur - Kumbhalgarh - Jodhpur - Pokhran - Jaisalmer - Bikaner - Khimsar - Kuchaman - Mandawa - Delhi" />
      </Field>
      <input type="hidden" name="tourHighlights" value={JSON.stringify(completeHighlights)} />
      <TourHighlightsEditor highlights={tourHighlights} onChange={setTourHighlights} />
      <input type="hidden" name="detailedItinerary" value={JSON.stringify(detailedItinerary)} />
      <DetailedItineraryEditor value={detailedItinerary} onChange={setDetailedItinerary} />
      <input type="hidden" name="hotelsOffered" value={JSON.stringify(completeHotels)} />
      <HotelsOfferedEditor value={hotelsOffered} onChange={setHotelsOffered} />
      <input type="hidden" name="contentSections" value={JSON.stringify(contentSections.filter((section) => section.title.trim() || section.contentHtml.trim()))} />
      <CustomContentSectionsEditor sections={contentSections} onChange={setContentSections} />
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Meta title"><Input name="metaTitle" placeholder="SEO title" /></Field>
        <Field label="Meta description"><Input name="metaDescription" placeholder="SEO description" /></Field>
      </div>
      <div className="flex justify-end">
        <Button disabled={pending}><Save className="h-4 w-4" /> {pending ? "Creating..." : "Create itinerary"}</Button>
      </div>
    </form>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div className="space-y-2"><Label>{label}</Label>{children}</div>;
}
