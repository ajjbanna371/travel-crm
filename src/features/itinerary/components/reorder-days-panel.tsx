"use client";

import { ArrowDown, ArrowUp, Save } from "lucide-react";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { reorderPackageDaysAction } from "../itinerary.actions";
import type { ItineraryDayDetail } from "../itinerary.types";

export function ReorderDaysPanel({ packageId, days }: { packageId: string; days: ItineraryDayDetail[] }) {
  const [ordered, setOrdered] = useState(days.map((day) => day.id));
  const [pending, startTransition] = useTransition();
  const map = new Map(days.map((day) => [day.id, day]));
  function move(index: number, delta: number) {
    const next = [...ordered];
    const target = index + delta;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    setOrdered(next);
  }
  return <div className="space-y-2 rounded-xl border bg-card p-3"><p className="text-sm font-medium">Reorder days</p>{ordered.map((id, index) => <div key={id} className="flex items-center justify-between rounded-lg border p-2 text-sm"><span>{index + 1}. {map.get(id)?.title}</span><div className="flex gap-1"><Button type="button" size="icon" variant="outline" onClick={() => move(index, -1)}><ArrowUp className="h-4 w-4" /></Button><Button type="button" size="icon" variant="outline" onClick={() => move(index, 1)}><ArrowDown className="h-4 w-4" /></Button></div></div>)}<Button size="sm" disabled={pending || ordered.length === 0} onClick={() => startTransition(async () => { const fd = new FormData(); fd.set("packageId", packageId); fd.set("orderedDayIds", JSON.stringify(ordered)); const result = await reorderPackageDaysAction(fd); if (!result.success) toast.error(result.error); else toast.success(result.message); })}><Save className="h-4 w-4" /> Save order</Button></div>;
}
