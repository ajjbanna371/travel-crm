"use client";

import { Save } from "lucide-react";
import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { upsertFoodAction } from "../itinerary.actions";
import type { Food } from "../itinerary.types";

export function FoodBlockForm({ packageId, dayId, food }: { packageId: string; dayId: string; food?: Food | null }) {
  const [pending, startTransition] = useTransition();
  return <form className="space-y-3" onSubmit={(event) => { event.preventDefault(); const fd = new FormData(event.currentTarget); fd.set("packageId", packageId); fd.set("dayId", dayId); startTransition(async () => { const result = await upsertFoodAction(fd); if (!result.success) toast.error(result.error); else toast.success(result.message); }); }}><div className="grid gap-2 sm:grid-cols-4">{["breakfastIncluded", "lunchIncluded", "dinnerIncluded", "snacksIncluded"].map((name) => <label key={name} className="flex items-center gap-2 rounded-lg border p-2 text-sm"><input name={name} type="checkbox" defaultChecked={Boolean(food?.[name as keyof Food])} /> {name.replace("Included", "")}</label>)}</div><Label>Food notes</Label><Textarea name="customFoodNotes" rows={3} defaultValue={food?.customFoodNotes ?? ""} /><Button size="sm" disabled={pending}><Save className="h-4 w-4" /> {pending ? "Saving..." : "Save food"}</Button></form>;
}
