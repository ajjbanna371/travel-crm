import { MapPin } from "lucide-react";

export type ItineraryCardProps = {
  day: string;
  title: string;
  location: string;
  summary: string;
};

export function ItineraryCard({ day, title, location, summary }: ItineraryCardProps) {
  return (
    <article className="rounded-xl border bg-card p-4 shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">{day}</p>
      <h3 className="mt-2 font-heading text-base font-semibold">{title}</h3>
      <p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
        <MapPin className="h-4 w-4" />
        {location}
      </p>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">{summary}</p>
    </article>
  );
}
