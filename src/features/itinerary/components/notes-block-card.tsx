import { ItineraryBlockCard } from "./itinerary-block-card";
import { NotesBlockForm } from "./notes-block-form";
import type { Notes } from "../itinerary.types";

export function NotesBlockCard({ packageId, dayId, notes }: { packageId: string; dayId: string; notes?: Notes | null }) {
  return <ItineraryBlockCard title="Notes" description="Customer-visible notes and internal admin-only notes."><NotesBlockForm packageId={packageId} dayId={dayId} notes={notes} /></ItineraryBlockCard>;
}
