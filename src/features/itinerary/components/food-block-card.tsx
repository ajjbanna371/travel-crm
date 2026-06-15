import { ItineraryBlockCard } from "./itinerary-block-card";
import { FoodBlockForm } from "./food-block-form";
import type { Food } from "../itinerary.types";

export function FoodBlockCard({ packageId, dayId, food }: { packageId: string; dayId: string; food?: Food | null }) {
  return <ItineraryBlockCard title="Food" description="Meal inclusions and custom meal notes."><FoodBlockForm packageId={packageId} dayId={dayId} food={food} /></ItineraryBlockCard>;
}
