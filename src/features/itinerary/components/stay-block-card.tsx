import { ItineraryBlockCard } from "./itinerary-block-card";
import { StayBlockForm } from "./stay-block-form";
import type { Stay } from "../itinerary.types";

export function StayBlockCard({ packageId, dayId, stay }: { packageId: string; dayId: string; stay?: Stay | null }) {
  return <ItineraryBlockCard title="Stay / Hotel" description={stay ? `${stay.hotelName}${stay.roomType ? ` · ${stay.roomType}` : ""}` : "Add hotel or stay details for this day."}><StayBlockForm packageId={packageId} dayId={dayId} stay={stay} /></ItineraryBlockCard>;
}
