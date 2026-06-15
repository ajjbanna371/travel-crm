import Link from "next/link";
import { Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ActivityBlockList } from "./activity-block-list";
import { AutoSaveIndicator } from "./auto-save-indicator";
import { FoodBlockCard } from "./food-block-card";
import { ItineraryDayCard } from "./itinerary-day-card";
import { ItineraryDaySidebar } from "./itinerary-day-sidebar";
import { ItineraryTemplateDialog } from "./itinerary-template-dialog";
import { NotesBlockCard } from "./notes-block-card";
import { ReorderDaysPanel } from "./reorder-days-panel";
import { StayBlockCard } from "./stay-block-card";
import { TransportBlockCard } from "./transport-block-card";
import type { ItinerarySummary, PackageItinerary, VehicleCategoryOption } from "../itinerary.types";

export function ItineraryBuilderShell({ itinerary, summary, vehicles, activeDayId }: { itinerary: PackageItinerary; summary: ItinerarySummary; vehicles: VehicleCategoryOption[]; activeDayId?: string }) {
  const activeDay = itinerary.days.find((day) => day.id === activeDayId) ?? itinerary.days[0] ?? null;
  return (
    <div className="grid gap-4 xl:grid-cols-[260px_1fr_300px]">
      <div className="xl:sticky xl:top-20 xl:self-start"><ItineraryDaySidebar itinerary={itinerary} activeDayId={activeDay?.id} /></div>
      <main className="space-y-4">
        {activeDay ? (
          <>
            <ItineraryDayCard packageId={itinerary.package.id} day={activeDay} />
            <ActivityBlockList packageId={itinerary.package.id} dayId={activeDay.id} activities={activeDay.activities} />
            <StayBlockCard packageId={itinerary.package.id} dayId={activeDay.id} stay={activeDay.stay} />
            <FoodBlockCard packageId={itinerary.package.id} dayId={activeDay.id} food={activeDay.food} />
            <TransportBlockCard packageId={itinerary.package.id} dayId={activeDay.id} transport={activeDay.transport} vehicles={vehicles} />
            <NotesBlockCard packageId={itinerary.package.id} dayId={activeDay.id} notes={activeDay.notes} />
          </>
        ) : <div className="grid min-h-80 place-items-center rounded-xl border bg-card p-6 text-center text-muted-foreground">Start building this package itinerary by adding Day 1.</div>}
      </main>
      <aside className="space-y-4 xl:sticky xl:top-20 xl:self-start">
        <div className="rounded-xl border bg-card p-4">
          <div className="mb-3 flex items-center justify-between gap-3"><p className="font-medium">Summary</p><AutoSaveIndicator state="manual" /></div>
          <dl className="space-y-2 text-sm">
            <Row label="Total days" value={summary.totalDays} />
            <Row label="Activities" value={summary.activitiesCount} />
            <Row label="Hotel nights" value={summary.hotelNightsCount} />
            <Row label="Optional total" value={`₹${summary.optionalActivitiesTotal.toLocaleString("en-IN")}`} />
            <Row label="Cities" value={summary.citiesCovered.join(", ") || "-"} />
          </dl>
          {summary.warnings.length ? <div className="mt-4 rounded-lg bg-amber-50 p-3 text-xs text-amber-800">{summary.warnings.slice(0, 5).map((warning) => <p key={warning}>{warning}</p>)}</div> : null}
          <Link href={`/agency/packages/${itinerary.package.id}/itinerary/preview`}><Button className="mt-4 w-full" variant="outline"><Eye className="h-4 w-4" /> Preview itinerary</Button></Link>
        </div>
        <ReorderDaysPanel packageId={itinerary.package.id} days={itinerary.days} />
        <ItineraryTemplateDialog packageId={itinerary.package.id} />
      </aside>
    </div>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return <div className="flex justify-between gap-3"><dt className="text-muted-foreground">{label}</dt><dd className="text-right font-medium">{value}</dd></div>;
}
