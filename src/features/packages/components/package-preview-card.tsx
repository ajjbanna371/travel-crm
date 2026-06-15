import Image from "next/image";
import { CalendarDays, MapPin } from "lucide-react";
import { PackageCategoryBadge } from "./package-category-badge";
import { PackagePricingCard } from "./package-pricing-card";
import type { PackageDetail } from "../packages.types";

type PreviewDay = {
  id: string;
  dayNumber: number;
  title: string;
  city?: string | null;
  location?: string | null;
  description?: string | null;
  activities?: { id: string; name: string; isIncluded: boolean; price?: string | number | null }[];
};

export function PackagePreviewCard({ pkg, itineraryDays = [] }: { pkg: PackageDetail; itineraryDays?: PreviewDay[] }) {
  return (
    <div className="overflow-hidden rounded-xl border bg-card">
      <div className="relative min-h-[360px] bg-muted md:min-h-[520px]">
        {pkg.bannerImageUrl ? <Image src={pkg.bannerImageUrl} alt={pkg.title} fill className="object-cover" priority /> : <div className="grid h-[360px] place-items-center text-muted-foreground md:h-[520px]">Add a banner image to make this package look premium.</div>}
        <div className="absolute inset-x-0 bottom-0 bg-black/45 p-6 text-white md:p-10">
          <div className="mb-3"><PackageCategoryBadge category={pkg.category} /></div>
          <h1 className="max-w-4xl text-3xl font-semibold md:text-5xl">{pkg.title}</h1>
          <div className="mt-4 flex flex-wrap gap-4 text-sm"><span className="inline-flex items-center gap-2"><MapPin className="h-4 w-4" /> {pkg.destination}</span><span className="inline-flex items-center gap-2"><CalendarDays className="h-4 w-4" /> {pkg.duration}</span><span>₹{Number(pkg.finalPrice ?? 0).toLocaleString("en-IN")} onwards</span></div>
        </div>
      </div>
      <div className="grid gap-8 p-5 md:p-8 xl:grid-cols-[1fr_320px]">
        <div className="space-y-8">
          {pkg.images.length ? <div className="grid gap-3 md:grid-cols-3">{pkg.images.slice(0, 6).map((image) => <div key={image.id} className="relative aspect-[4/3] overflow-hidden rounded-lg bg-muted"><Image src={image.imageUrl} alt={image.altText ?? pkg.title} fill className="object-cover" /></div>)}</div> : <Empty text="Upload beautiful destination images to improve package conversion." />}
          <Section title="About this package"><RichText html={pkg.fullDescription || pkg.shortDescription || ""} /></Section>
          <div className="grid gap-4 md:grid-cols-2"><List title="Inclusions" rows={pkg.inclusions ?? []} /><List title="Exclusions" rows={pkg.exclusions ?? []} /></div>
          <Section title="Terms and cancellation"><div className="grid gap-4 md:grid-cols-2"><RichText html={pkg.termsAndConditions || "Terms not added yet."} /><RichText html={pkg.cancellationPolicy || "Cancellation policy not added yet."} /></div></Section>
          <Section title="Available dates">{pkg.availableDates?.length ? <div className="flex flex-wrap gap-2">{pkg.availableDates.map((date) => <span key={date} className="rounded-full border px-3 py-1 text-sm">{date}</span>)}</div> : <Empty text="No available dates added yet." />}</Section>
          <Section title="Day-wise itinerary">{itineraryDays.length ? <div className="space-y-3">{itineraryDays.map((day) => <article key={day.id} className="rounded-xl border bg-background p-4"><p className="text-xs font-medium uppercase text-muted-foreground">Day {day.dayNumber}</p><h3 className="mt-1 font-semibold">{day.title}</h3><p className="text-sm text-muted-foreground">{[day.city, day.location].filter(Boolean).join(" · ")}</p>{day.description ? <p className="mt-2 whitespace-pre-wrap text-sm text-muted-foreground">{day.description}</p> : null}{day.activities?.length ? <div className="mt-3 flex flex-wrap gap-2">{day.activities.slice(0, 4).map((activity) => <span key={activity.id} className="rounded-full border px-3 py-1 text-xs">{activity.name} · {activity.isIncluded ? "Included" : `Optional ₹${Number(activity.price ?? 0).toLocaleString("en-IN")}`}</span>)}</div> : null}</article>)}</div> : <Empty text="Build the day-wise itinerary from this package to show trip days here." />}</Section>
        </div>
        <div className="space-y-4"><PackagePricingCard startingPrice={pkg.startingPrice} finalPrice={pkg.finalPrice} discount={pkg.discount} /><div className="rounded-xl border bg-muted p-4 text-sm text-muted-foreground">CTA placeholder for public package inquiry and booking conversion.</div></div>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return <section><h2 className="mb-3 text-xl font-semibold">{title}</h2>{children}</section>;
}

function List({ title, rows }: { title: string; rows: string[] }) {
  return <Section title={title}>{rows.length ? <ul className="space-y-2 text-sm text-muted-foreground">{rows.map((row) => <li key={row}>- {row}</li>)}</ul> : <Empty text={`${title} not added yet.`} />}</Section>;
}

function Empty({ text }: { text: string }) {
  return <div className="rounded-xl border bg-muted/50 p-4 text-sm text-muted-foreground">{text}</div>;
}

function RichText({ html }: { html: string }) {
  return <div className="prose prose-sm max-w-none text-muted-foreground" dangerouslySetInnerHTML={{ __html: html }} />;
}
