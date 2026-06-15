import { ItineraryBlockCard } from "./itinerary-block-card";
import { TransportBlockForm } from "./transport-block-form";
import type { Transport, VehicleCategoryOption } from "../itinerary.types";

export function TransportBlockCard({ packageId, dayId, transport, vehicles }: { packageId: string; dayId: string; transport?: Transport | null; vehicles: VehicleCategoryOption[] }) {
  return <ItineraryBlockCard title="Transport" description="Add pickup, drop, vehicle type, and travel time."><TransportBlockForm packageId={packageId} dayId={dayId} transport={transport} vehicles={vehicles} /></ItineraryBlockCard>;
}
