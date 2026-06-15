"use client";

/* eslint-disable @next/next/no-img-element */

import { useEffect, useMemo, useState, useTransition } from "react";
import { ArrowDown, ArrowUp, Copy, ImagePlus, Plus, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { updateCustomItineraryAction, uploadCustomItineraryImageAction } from "../custom-itinerary.actions";
import type { CustomItinerary, CustomItineraryActivity, CustomItineraryData, CustomItineraryDay, CustomItineraryStatus } from "../custom-itinerary.types";
import { CustomContentSectionsEditor } from "./custom-content-sections-editor";
import { DbBannerImageInput } from "./db-banner-image-input";
import { DetailedItineraryEditor } from "./detailed-itinerary-editor";
import { HotelsOfferedEditor } from "./hotels-offered-editor";
import { TourHighlightsEditor } from "./tour-highlights-editor";

const statuses: CustomItineraryStatus[] = ["DRAFT", "READY", "SENT", "CONFIRMED", "ARCHIVED"];

function uid() {
  return globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2);
}

function blankActivity(): CustomItineraryActivity {
  return { id: uid(), title: "New activity", isIncluded: true };
}

function blankDay(dayNumber: number): CustomItineraryDay {
  return {
    id: uid(),
    dayNumber,
    title: `Day ${dayNumber}`,
    images: [],
    activities: [],
    stay: { images: [] },
    meals: { breakfast: false, lunch: false, dinner: false },
    transport: {}
  };
}

export function CustomItineraryBuilder({ itineraryId }: { itineraryId: string }) {
  const [itinerary, setItinerary] = useState<CustomItinerary | null>(null);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [category, setCategory] = useState("");
  const [metaTitle, setMetaTitle] = useState("");
  const [metaDescription, setMetaDescription] = useState("");
  const [duration, setDuration] = useState("");
  const [destinationCovered, setDestinationCovered] = useState("");
  const [status, setStatus] = useState<CustomItineraryStatus>("DRAFT");
  const [coverImageUrl, setCoverImageUrl] = useState("");
  const [data, setData] = useState<CustomItineraryData>({ overview: "", tourHighlights: [], detailedItinerary: { heading: "Detailed Itinerary for Rajasthan Forts and Palaces Tour", bannerImage: "", days: [] }, hotelsOffered: { heading: "Hotels Offered", rows: [] }, contentSections: [], inclusions: [], exclusions: [], terms: [], days: [] });
  const [activeDayId, setActiveDayId] = useState(data.days[0]?.id ?? "");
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
        setMetaTitle(loaded.metaTitle ?? "");
        setMetaDescription(loaded.metaDescription ?? "");
        setDuration(loaded.duration ?? "");
        setDestinationCovered(loaded.destinationCovered ?? "");
        setStatus(loaded.status as CustomItineraryStatus);
        setCoverImageUrl(loaded.coverImageUrl ?? "");
        setData(loaded.data);
        setActiveDayId(loaded.data.days[0]?.id ?? "");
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

  const activeDay = useMemo(() => data.days.find((day) => day.id === activeDayId) ?? data.days[0], [activeDayId, data.days]);
  const totalActivities = data.days.reduce((sum, day) => sum + day.activities.length, 0);

  function replaceData(next: CustomItineraryData) {
    setData({ ...next, days: next.days.map((day, index) => ({ ...day, dayNumber: index + 1 })) });
  }

  function updateDay(dayId: string, patch: Partial<CustomItineraryDay>) {
    replaceData({ ...data, days: data.days.map((day) => day.id === dayId ? { ...day, ...patch } : day) });
  }

  function addDay() {
    const day = blankDay(data.days.length + 1);
    replaceData({ ...data, days: [...data.days, day] });
    setActiveDayId(day.id);
  }

  function duplicateDay(day: CustomItineraryDay) {
    const copy = { ...day, id: uid(), title: `${day.title} Copy`, images: [...day.images], activities: day.activities.map((activity) => ({ ...activity, id: uid() })), stay: { ...day.stay, images: [...day.stay.images] }, meals: { ...day.meals }, transport: { ...day.transport } };
    const index = data.days.findIndex((item) => item.id === day.id);
    const days = [...data.days];
    days.splice(index + 1, 0, copy);
    replaceData({ ...data, days });
    setActiveDayId(copy.id);
  }

  function moveDay(dayId: string, direction: -1 | 1) {
    const index = data.days.findIndex((day) => day.id === dayId);
    const target = index + direction;
    if (index < 0 || target < 0 || target >= data.days.length) return;
    const days = [...data.days];
    [days[index], days[target]] = [days[target], days[index]];
    replaceData({ ...data, days });
  }

  function removeDay(dayId: string) {
    const days = data.days.filter((day) => day.id !== dayId);
    replaceData({ ...data, days });
    setActiveDayId(days[0]?.id ?? "");
  }

  function updateList(key: "inclusions" | "exclusions" | "terms", value: string) {
    setData({ ...data, [key]: value.split("\n").map((item) => item.trim()).filter(Boolean) });
  }

  function save() {
    if (!itinerary) return;
    startTransition(async () => {
      const result = await updateCustomItineraryAction({
        id: itinerary.id,
        title,
        slug,
        category,
        metaTitle,
        metaDescription,
        duration,
        destinationCovered,
        status,
        coverImageUrl,
        data
      });
      if (!result.success) toast.error(result.error);
      else toast.success(result.message);
    });
  }

  async function uploadImage(file: File, scope: "cover" | "day" | "stay" | "activity", dayId?: string) {
    if (!itinerary) return "";
    const fd = new FormData();
    fd.set("itineraryId", itinerary.id);
    fd.set("scope", scope);
    if (dayId) fd.set("dayId", dayId);
    fd.set("file", file);
    const result = await uploadCustomItineraryImageAction(fd);
    if (!result.success || !result.data) {
      toast.error(result.error);
      return "";
    }
    toast.success(result.message);
    return result.data.url;
  }

  return (
    loading || !itinerary ? (
      <div className="grid min-h-96 place-items-center rounded-xl border bg-card p-6 text-sm text-muted-foreground">Loading itinerary...</div>
    ) : (
    <div className="grid gap-4 xl:grid-cols-[270px_1fr_310px]">
      <aside className="space-y-3 xl:sticky xl:top-20 xl:self-start">
        <div className="rounded-xl border bg-card p-4">
          <p className="font-semibold">Days</p>
          <p className="mt-1 text-xs text-muted-foreground">{data.days.length} days · {totalActivities} activities</p>
          <div className="mt-3 space-y-1">
            {data.days.map((day) => (
              <button key={day.id} type="button" onClick={() => setActiveDayId(day.id)} className={`w-full rounded-lg border px-3 py-2 text-left text-sm ${activeDay?.id === day.id ? "bg-secondary text-primary" : "bg-card"}`}>
                <span className="font-medium">Day {day.dayNumber}</span>
                <span className="block truncate text-xs text-muted-foreground">{day.title}</span>
              </button>
            ))}
          </div>
          <Button className="mt-3 w-full" onClick={addDay}><Plus className="h-4 w-4" /> Add day</Button>
        </div>
      </aside>

      <main className="space-y-4">
        <section className="rounded-xl border bg-card p-4">
          <div className="grid gap-4 lg:grid-cols-[1fr_220px]">
            <div className="space-y-4">
              <div className="grid gap-3 md:grid-cols-2">
                <Field label="Itinerary title"><Input value={title} onChange={(event) => setTitle(event.target.value)} /></Field>
                <Field label="Slug"><Input value={slug} onChange={(event) => setSlug(event.target.value)} placeholder="north-india-private-tour" /></Field>
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                <Field label="Category"><Input value={category} onChange={(event) => setCategory(event.target.value)} placeholder="Heritage Tour" /></Field>
                <Field label="Duration"><Input value={duration} onChange={(event) => setDuration(event.target.value)} placeholder="20 Nights & 21 Days" /></Field>
              </div>
              <Field label="Destination Covered"><Textarea value={destinationCovered} onChange={(event) => setDestinationCovered(event.target.value)} placeholder="Delhi - Neemrana - Bharatpur - Jaipur - Ranthambore - Bundi - Chittorgarh - Devgarh - Udaipur - Kumbhalgarh - Jodhpur - Pokhran - Jaisalmer - Bikaner - Khimsar - Kuchaman - Mandawa - Delhi" /></Field>
              <div className="grid gap-3 md:grid-cols-2">
                <Field label="Meta title"><Input value={metaTitle} onChange={(event) => setMetaTitle(event.target.value)} /></Field>
                <Field label="Meta description"><Input value={metaDescription} onChange={(event) => setMetaDescription(event.target.value)} /></Field>
              </div>
              <Field label="Overview"><Textarea value={data.overview ?? ""} onChange={(event) => setData({ ...data, overview: event.target.value })} /></Field>
            </div>
            <div className="space-y-3">
              <DbBannerImageInput value={coverImageUrl} onChange={setCoverImageUrl} />
              <Field label="Status">
                <Select value={status} onChange={(event) => setStatus(event.target.value as CustomItineraryStatus)}>
                  {statuses.map((item) => <option key={item} value={item}>{item}</option>)}
                </Select>
              </Field>
            </div>
          </div>
        </section>

        <TourHighlightsEditor
          highlights={data.tourHighlights}
          onChange={(tourHighlights) => setData({ ...data, tourHighlights })}
        />

        <DetailedItineraryEditor
          value={data.detailedItinerary}
          onChange={(detailedItinerary) => setData({ ...data, detailedItinerary })}
        />

        <HotelsOfferedEditor
          value={data.hotelsOffered}
          onChange={(hotelsOffered) => setData({ ...data, hotelsOffered })}
        />

        <CustomContentSectionsEditor
          sections={data.contentSections}
          onChange={(contentSections) => setData({ ...data, contentSections })}
        />

        {activeDay ? <DayEditor day={activeDay} updateDay={updateDay} moveDay={moveDay} duplicateDay={duplicateDay} removeDay={removeDay} uploadImage={uploadImage} canMoveUp={activeDay.dayNumber > 1} canMoveDown={activeDay.dayNumber < data.days.length} /> : (
          <div className="grid min-h-72 place-items-center rounded-xl border bg-card p-6 text-center text-muted-foreground">
            <div><p className="font-medium text-foreground">No days yet</p><Button className="mt-3" onClick={addDay}><Plus className="h-4 w-4" /> Add Day 1</Button></div>
          </div>
        )}
      </main>

      <aside className="space-y-4 xl:sticky xl:top-20 xl:self-start">
        <div className="rounded-xl border bg-card p-4">
          <div className="flex items-center justify-between gap-3"><p className="font-medium">Summary</p><Button size="sm" onClick={save} disabled={pending}><Save className="h-4 w-4" /> {pending ? "Saving" : "Save"}</Button></div>
          <dl className="mt-4 space-y-2 text-sm">
            <Row label="Days" value={data.days.length} />
            <Row label="Activities" value={totalActivities} />
            <Row label="Duration" value={duration || "-"} />
            <Row label="Category" value={category || "-"} />
            <Row label="Status" value={status} />
          </dl>
        </div>
        <ListEditor title="Inclusions" value={data.inclusions} onChange={(value) => updateList("inclusions", value)} />
        <ListEditor title="Exclusions" value={data.exclusions} onChange={(value) => updateList("exclusions", value)} />
        <ListEditor title="Terms" value={data.terms} onChange={(value) => updateList("terms", value)} />
      </aside>
    </div>
    )
  );
}

function DayEditor({ day, updateDay, moveDay, duplicateDay, removeDay, uploadImage, canMoveUp, canMoveDown }: {
  day: CustomItineraryDay;
  updateDay: (dayId: string, patch: Partial<CustomItineraryDay>) => void;
  moveDay: (dayId: string, direction: -1 | 1) => void;
  duplicateDay: (day: CustomItineraryDay) => void;
  removeDay: (dayId: string) => void;
  uploadImage: (file: File, scope: "cover" | "day" | "stay" | "activity", dayId?: string) => Promise<string>;
  canMoveUp: boolean;
  canMoveDown: boolean;
}) {
  const patch = (patchValue: Partial<CustomItineraryDay>) => updateDay(day.id, patchValue);
  const updateActivity = (activityId: string, patchValue: Partial<CustomItineraryActivity>) => patch({ activities: day.activities.map((activity) => activity.id === activityId ? { ...activity, ...patchValue } : activity) });

  return (
    <section className="space-y-4 rounded-xl border bg-card p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div><p className="font-semibold">Day {day.dayNumber}</p><p className="text-xs text-muted-foreground">{day.city || day.location || "Custom day plan"}</p></div>
        <div className="flex gap-2">
          <Button variant="outline" size="icon" disabled={!canMoveUp} onClick={() => moveDay(day.id, -1)} aria-label="Move day up"><ArrowUp className="h-4 w-4" /></Button>
          <Button variant="outline" size="icon" disabled={!canMoveDown} onClick={() => moveDay(day.id, 1)} aria-label="Move day down"><ArrowDown className="h-4 w-4" /></Button>
          <Button variant="outline" size="icon" onClick={() => duplicateDay(day)} aria-label="Duplicate day"><Copy className="h-4 w-4" /></Button>
          <Button variant="outline" size="icon" onClick={() => removeDay(day.id)} aria-label="Delete day"><Trash2 className="h-4 w-4" /></Button>
        </div>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        <Field label="Day title"><Input value={day.title} onChange={(event) => patch({ title: event.target.value })} /></Field>
        <Field label="Date"><Input type="date" value={day.date ?? ""} onChange={(event) => patch({ date: event.target.value })} /></Field>
        <Field label="City"><Input value={day.city ?? ""} onChange={(event) => patch({ city: event.target.value })} /></Field>
        <Field label="Location"><Input value={day.location ?? ""} onChange={(event) => patch({ location: event.target.value })} /></Field>
      </div>
      <Field label="Day summary"><Textarea value={day.summary ?? ""} onChange={(event) => patch({ summary: event.target.value })} /></Field>
      <ImageUploader label="Day images" imageUrl={day.images[0]} onUpload={async (file) => {
        const url = await uploadImage(file, "day", day.id);
        if (url) patch({ images: [...day.images, url] });
      }} />

      <Block title="Activities" action={<Button size="sm" variant="outline" onClick={() => patch({ activities: [...day.activities, blankActivity()] })}><Plus className="h-4 w-4" /> Add</Button>}>
        <div className="space-y-3">
          {day.activities.map((activity) => (
            <div key={activity.id} className="rounded-lg border p-3">
              <div className="grid gap-3 md:grid-cols-2">
                <Field label="Activity"><Input value={activity.title} onChange={(event) => updateActivity(activity.id, { title: event.target.value })} /></Field>
                <Field label="Type"><Input value={activity.type ?? ""} onChange={(event) => updateActivity(activity.id, { type: event.target.value })} /></Field>
                <Field label="Start"><Input value={activity.startTime ?? ""} onChange={(event) => updateActivity(activity.id, { startTime: event.target.value })} /></Field>
                <Field label="End"><Input value={activity.endTime ?? ""} onChange={(event) => updateActivity(activity.id, { endTime: event.target.value })} /></Field>
                <Field label="Location"><Input value={activity.location ?? ""} onChange={(event) => updateActivity(activity.id, { location: event.target.value })} /></Field>
                <Field label="Price"><Input value={activity.price ?? ""} onChange={(event) => updateActivity(activity.id, { price: event.target.value })} /></Field>
              </div>
              <Field label="Description"><Textarea value={activity.description ?? ""} onChange={(event) => updateActivity(activity.id, { description: event.target.value })} /></Field>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={activity.isIncluded} onChange={(event) => updateActivity(activity.id, { isIncluded: event.target.checked })} /> Included</label>
                <div className="flex gap-2">
                  <ImageInput onUpload={async (file) => updateActivity(activity.id, { imageUrl: await uploadImage(file, "activity", day.id) })} />
                  <Button variant="ghost" size="icon" onClick={() => patch({ activities: day.activities.filter((item) => item.id !== activity.id) })} aria-label="Delete activity"><Trash2 className="h-4 w-4" /></Button>
                </div>
              </div>
              {activity.imageUrl ? <img src={activity.imageUrl} alt="" className="mt-3 h-24 w-full rounded-lg object-cover" /> : null}
            </div>
          ))}
        </div>
      </Block>

      <Block title="Stay">
        <div className="grid gap-3 md:grid-cols-2">
          <Field label="Hotel"><Input value={day.stay.hotelName ?? ""} onChange={(event) => patch({ stay: { ...day.stay, hotelName: event.target.value } })} /></Field>
          <Field label="Room"><Input value={day.stay.roomType ?? ""} onChange={(event) => patch({ stay: { ...day.stay, roomType: event.target.value } })} /></Field>
          <Field label="Check in"><Input value={day.stay.checkInTime ?? ""} onChange={(event) => patch({ stay: { ...day.stay, checkInTime: event.target.value } })} /></Field>
          <Field label="Check out"><Input value={day.stay.checkOutTime ?? ""} onChange={(event) => patch({ stay: { ...day.stay, checkOutTime: event.target.value } })} /></Field>
        </div>
        <Field label="Stay notes"><Textarea value={day.stay.notes ?? ""} onChange={(event) => patch({ stay: { ...day.stay, notes: event.target.value } })} /></Field>
        <ImageInput onUpload={async (file) => {
          const url = await uploadImage(file, "stay", day.id);
          if (url) patch({ stay: { ...day.stay, images: [...day.stay.images, url] } });
        }} />
      </Block>

      <Block title="Meals & Transport">
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="space-y-3">
            <div className="flex flex-wrap gap-4 text-sm">
              {(["breakfast", "lunch", "dinner"] as const).map((meal) => <label key={meal} className="flex items-center gap-2 capitalize"><input type="checkbox" checked={day.meals[meal]} onChange={(event) => patch({ meals: { ...day.meals, [meal]: event.target.checked } })} /> {meal}</label>)}
            </div>
            <Field label="Meal notes"><Textarea value={day.meals.notes ?? ""} onChange={(event) => patch({ meals: { ...day.meals, notes: event.target.value } })} /></Field>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            <Field label="Pickup"><Input value={day.transport.pickup ?? ""} onChange={(event) => patch({ transport: { ...day.transport, pickup: event.target.value } })} /></Field>
            <Field label="Drop"><Input value={day.transport.drop ?? ""} onChange={(event) => patch({ transport: { ...day.transport, drop: event.target.value } })} /></Field>
            <Field label="Vehicle"><Input value={day.transport.vehicle ?? ""} onChange={(event) => patch({ transport: { ...day.transport, vehicle: event.target.value } })} /></Field>
            <Field label="Duration"><Input value={day.transport.duration ?? ""} onChange={(event) => patch({ transport: { ...day.transport, duration: event.target.value } })} /></Field>
          </div>
        </div>
      </Block>

      <Field label="Internal day notes"><Textarea value={day.notes ?? ""} onChange={(event) => patch({ notes: event.target.value })} /></Field>
    </section>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div className="space-y-2"><Label>{label}</Label>{children}</div>;
}

function Block({ title, action, children }: { title: string; action?: React.ReactNode; children: React.ReactNode }) {
  return <div className="space-y-3 rounded-lg border p-3"><div className="flex items-center justify-between gap-3"><p className="font-medium">{title}</p>{action}</div>{children}</div>;
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return <div className="flex justify-between gap-3"><dt className="text-muted-foreground">{label}</dt><dd className="text-right font-medium">{value}</dd></div>;
}

function ListEditor({ title, value, onChange }: { title: string; value: string[]; onChange: (value: string) => void }) {
  return <div className="rounded-xl border bg-card p-4"><Field label={title}><Textarea value={value.join("\n")} onChange={(event) => onChange(event.target.value)} placeholder="One item per line" /></Field></div>;
}

function ImageInput({ onUpload }: { onUpload: (file: File) => void | Promise<void> }) {
  return (
    <label className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-lg border bg-card px-3 text-sm font-medium hover:bg-accent">
      <ImagePlus className="h-4 w-4" /> Upload
      <input type="file" accept="image/*" className="sr-only" onChange={(event) => {
        const file = event.target.files?.[0];
        if (file) void onUpload(file);
        event.currentTarget.value = "";
      }} />
    </label>
  );
}

function ImageUploader({ label, imageUrl, onUpload }: { label: string; imageUrl?: string; onUpload: (file: File) => void | Promise<void> }) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      {imageUrl ? <img src={imageUrl} alt="" className="h-32 w-full rounded-lg border object-cover" /> : <div className="grid h-32 place-items-center rounded-lg border bg-muted/30 text-xs text-muted-foreground">No image</div>}
      <ImageInput onUpload={onUpload} />
    </div>
  );
}
