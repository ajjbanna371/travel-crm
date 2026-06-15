"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { Save } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { updateCustomItineraryFormAction } from "../custom-itinerary.actions";
import type {
  CustomItinerary,
  CustomItineraryContentSection,
  CustomItineraryDetailedSection,
  CustomItineraryHighlight,
  CustomItineraryHotelsSection
} from "../custom-itinerary.types";
import { CustomContentSectionsEditor, defaultContentSections } from "./custom-content-sections-editor";
import { DbBannerImageInput } from "./db-banner-image-input";
import { DetailedItineraryEditor } from "./detailed-itinerary-editor";
import { HotelsOfferedEditor } from "./hotels-offered-editor";
import { TourHighlightsEditor } from "./tour-highlights-editor";

const blankDetailedItinerary: CustomItineraryDetailedSection = {
  heading: "Detailed Itinerary for Rajasthan Forts and Palaces Tour",
  bannerImage: "",
  days: []
};

export function CustomItineraryEditForm({ itineraryId }: { itineraryId: string }) {
  const router = useRouter();
  const [itinerary, setItinerary] = useState<CustomItinerary | null>(null);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [category, setCategory] = useState("");
  const [duration, setDuration] = useState("");
  const [destinationCovered, setDestinationCovered] = useState("");
  const [bannerImage, setBannerImage] = useState("");
  const [metaTitle, setMetaTitle] = useState("");
  const [metaDescription, setMetaDescription] = useState("");
  const [tourHighlights, setTourHighlights] = useState<CustomItineraryHighlight[]>([]);
  const [detailedItinerary, setDetailedItinerary] = useState<CustomItineraryDetailedSection>(blankDetailedItinerary);
  const [hotelsOffered, setHotelsOffered] = useState<CustomItineraryHotelsSection>({ heading: "Hotels Offered", rows: [] });
  const [contentSections, setContentSections] = useState<CustomItineraryContentSection[]>(defaultContentSections);
  const [initialSnapshot, setInitialSnapshot] = useState("");
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    let active = true;
    fetch(`/api/custom-itineraries/${itineraryId}`, { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Failed to load itinerary.");
        return response.json() as Promise<{ itinerary: CustomItinerary }>;
      })
      .then(({ itinerary: loaded }) => {
        if (!active) return;
        setItinerary(loaded);
        setTitle(loaded.title);
        setSlug(loaded.slug ?? "");
        setCategory(loaded.category ?? "");
        setDuration(loaded.duration ?? "");
        setDestinationCovered(loaded.destinationCovered ?? "");
        setBannerImage(loaded.coverImageUrl ?? "");
        setMetaTitle(loaded.metaTitle ?? "");
        setMetaDescription(loaded.metaDescription ?? "");
        setTourHighlights(loaded.data.tourHighlights ?? []);
        setDetailedItinerary(loaded.data.detailedItinerary ?? blankDetailedItinerary);
        setHotelsOffered(loaded.data.hotelsOffered ?? { heading: "Hotels Offered", rows: [] });
        setContentSections(loaded.data.contentSections?.length ? loaded.data.contentSections : defaultContentSections());
        setInitialSnapshot(snapshotFromItinerary(loaded));
      })
      .catch((error) => {
        if (!active) return;
        toast.error(error instanceof Error ? error.message : "Failed to load itinerary.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [itineraryId]);

  const completeHighlights = tourHighlights.filter((highlight) => highlight.city.trim() && highlight.placesToVisit.trim());
  const completeHotels = {
    ...hotelsOffered,
    rows: hotelsOffered.rows.filter((row) => row.city.trim() || row.basic3Star.trim() || row.threeStar.trim() || row.basic4Star.trim() || row.fourStar.trim())
  };
  const completeContentSections = contentSections.filter((section) => section.title.trim() || section.contentHtml.trim());

  function snapshot() {
    return JSON.stringify({
      title,
      slug,
      category,
      duration,
      destinationCovered,
      coverImageUrl: bannerImage,
      metaTitle,
      metaDescription,
      tourHighlights: completeHighlights,
      detailedItinerary,
      hotelsOffered: completeHotels,
      contentSections: completeContentSections
    });
  }

  function formData() {
    const fd = new FormData();
    fd.set("id", itineraryId);
    fd.set("title", title);
    fd.set("slug", slug);
    fd.set("category", category);
    fd.set("duration", duration);
    fd.set("destinationCovered", destinationCovered);
    fd.set("coverImageUrl", bannerImage);
    fd.set("metaTitle", metaTitle);
    fd.set("metaDescription", metaDescription);
    fd.set("tourHighlights", JSON.stringify(completeHighlights));
    fd.set("detailedItinerary", JSON.stringify(detailedItinerary));
    fd.set("hotelsOffered", JSON.stringify(completeHotels));
    fd.set("contentSections", JSON.stringify(completeContentSections));
    return fd;
  }

  function submit() {
    if (!itinerary) return;
    const nextSnapshot = snapshot();
    if (nextSnapshot === initialSnapshot) {
      toast.info("Nothing to update in itinerary.");
      return;
    }
    startTransition(async () => {
      const result = await updateCustomItineraryFormAction(formData());

      if (!result.success) {
        toast.error(result.error);
        return;
      }
      setInitialSnapshot(nextSnapshot);
      toast.success(result.message);
      router.push(`/agency/custom-itineraries/${itinerary.id}`);
      router.refresh();
    });
  }

  if (loading) {
    return <div className="grid min-h-96 place-items-center rounded-xl border bg-card p-6 text-sm text-muted-foreground">Loading itinerary...</div>;
  }

  if (!itinerary) {
    return <div className="grid min-h-96 place-items-center rounded-xl border bg-card p-6 text-sm text-muted-foreground">Itinerary could not be loaded.</div>;
  }

  return (
    <form
      className="space-y-5 rounded-xl border bg-card p-5"
      action={submit}
    >
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Title"><Input value={title} onChange={(event) => setTitle(event.target.value)} required placeholder="North India private tour" /></Field>
        <Field label="Slug"><Input value={slug} onChange={(event) => setSlug(event.target.value)} placeholder="north-india-private-tour" /></Field>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Category"><Input value={category} onChange={(event) => setCategory(event.target.value)} placeholder="Heritage Tour" /></Field>
        <Field label="Duration"><Input value={duration} onChange={(event) => setDuration(event.target.value)} placeholder="20 Nights & 21 Days" /></Field>
      </div>
      <DbBannerImageInput value={bannerImage} onChange={setBannerImage} />
      <Field label="Destination Covered">
        <Textarea value={destinationCovered} onChange={(event) => setDestinationCovered(event.target.value)} placeholder="Delhi - Neemrana - Bharatpur - Jaipur - Ranthambore - Bundi - Chittorgarh - Devgarh - Udaipur - Kumbhalgarh - Jodhpur - Pokhran - Jaisalmer - Bikaner - Khimsar - Kuchaman - Mandawa - Delhi" />
      </Field>
      <TourHighlightsEditor highlights={tourHighlights} onChange={setTourHighlights} />
      <DetailedItineraryEditor value={detailedItinerary} onChange={setDetailedItinerary} />
      <HotelsOfferedEditor value={hotelsOffered} onChange={setHotelsOffered} />
      <CustomContentSectionsEditor sections={contentSections} onChange={setContentSections} />
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Meta title"><Input value={metaTitle} onChange={(event) => setMetaTitle(event.target.value)} placeholder="SEO title" /></Field>
        <Field label="Meta description"><Input value={metaDescription} onChange={(event) => setMetaDescription(event.target.value)} placeholder="SEO description" /></Field>
      </div>
      <div className="flex justify-end">
        <Button disabled={pending}><Save className="h-4 w-4" /> {pending ? "Updating..." : "Update itinerary"}</Button>
      </div>
    </form>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div className="space-y-2"><Label>{label}</Label>{children}</div>;
}

function snapshotFromItinerary(itinerary: CustomItinerary) {
  const tourHighlights = itinerary.data.tourHighlights ?? [];
  const detailedItinerary = itinerary.data.detailedItinerary ?? blankDetailedItinerary;
  const hotelsOffered = itinerary.data.hotelsOffered ?? { heading: "Hotels Offered", rows: [] };
  const contentSections = itinerary.data.contentSections?.length ? itinerary.data.contentSections : defaultContentSections();

  return JSON.stringify({
    title: itinerary.title,
    slug: itinerary.slug ?? "",
    category: itinerary.category ?? "",
    duration: itinerary.duration ?? "",
    destinationCovered: itinerary.destinationCovered ?? "",
    coverImageUrl: itinerary.coverImageUrl ?? "",
    metaTitle: itinerary.metaTitle ?? "",
    metaDescription: itinerary.metaDescription ?? "",
    tourHighlights: tourHighlights.filter((highlight) => highlight.city.trim() && highlight.placesToVisit.trim()),
    detailedItinerary,
    hotelsOffered: {
      ...hotelsOffered,
      rows: hotelsOffered.rows.filter((row) => row.city.trim() || row.basic3Star.trim() || row.threeStar.trim() || row.basic4Star.trim() || row.fourStar.trim())
    },
    contentSections: contentSections.filter((section) => section.title.trim() || section.contentHtml.trim())
  });
}
