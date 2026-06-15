"use client";

import { Trash2 } from "lucide-react";
import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ItineraryBlockCard } from "./itinerary-block-card";
import { ActivityBlockForm } from "./activity-block-form";
import { deleteActivityAction } from "../itinerary.actions";
import type { Activity } from "../itinerary.types";

export function ActivityBlockList({ packageId, dayId, activities }: { packageId: string; dayId: string; activities: Activity[] }) {
  const [pending, startTransition] = useTransition();
  return <ItineraryBlockCard title="Activities" description="Sightseeing, transfers, adventure, leisure, and optional add-ons."><div className="space-y-4">{activities.length ? activities.map((activity) => <div key={activity.id} className="rounded-xl border p-3"><div className="mb-3 flex flex-wrap items-start justify-between gap-2"><div><p className="font-medium">{activity.name}</p><p className="text-xs text-muted-foreground">{activity.type || "Activity"} · {activity.location || "No location"} · {activity.isIncluded ? "Included" : `Optional ₹${Number(activity.price ?? 0).toLocaleString("en-IN")}`}</p></div><Button size="sm" variant="outline" disabled={pending} onClick={() => startTransition(async () => { const fd = new FormData(); fd.set("packageId", packageId); fd.set("activityId", activity.id); const result = await deleteActivityAction(fd); if (!result.success) toast.error(result.error); else toast.success(result.message); })}><Trash2 className="h-4 w-4" /> Delete</Button></div><ActivityBlockForm packageId={packageId} dayId={dayId} activity={activity} /></div>) : <p className="rounded-xl border bg-muted/50 p-4 text-sm text-muted-foreground">Add sightseeing, adventure, transfer, or optional activities.</p>}<div className="rounded-xl border p-3"><ActivityBlockForm packageId={packageId} dayId={dayId} /></div></div></ItineraryBlockCard>;
}
