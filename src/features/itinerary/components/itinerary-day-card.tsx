import { ItineraryBlockCard } from "./itinerary-block-card";
import { ItineraryDayActions } from "./itinerary-day-actions";
import { ItineraryDayForm } from "./itinerary-day-form";
import type { ItineraryDayDetail } from "../itinerary.types";

export function ItineraryDayCard({ packageId, day }: { packageId: string; day: ItineraryDayDetail }) {
  return <ItineraryBlockCard title={`Day ${day.dayNumber}: ${day.title}`} description={[day.city, day.location, day.route].filter(Boolean).join(" · ")} action={<ItineraryDayActions packageId={packageId} dayId={day.id} />}><ItineraryDayForm day={day} /></ItineraryBlockCard>;
}
