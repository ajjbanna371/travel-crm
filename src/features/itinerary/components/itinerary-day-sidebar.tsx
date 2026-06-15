"use client";

import Link from "next/link";
import { Eye, Plus, Save } from "lucide-react";
import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { addPackageDayAction } from "../itinerary.actions";
import type { PackageItinerary } from "../itinerary.types";

export function ItineraryDaySidebar({ itinerary, activeDayId }: { itinerary: PackageItinerary; activeDayId?: string }) {
  const [pending, startTransition] = useTransition();
  return <aside className="space-y-3"><div><p className="font-semibold">{itinerary.package.title}</p><p className="text-xs text-muted-foreground">{itinerary.package.duration} · {itinerary.package.days}D/{itinerary.package.nights}N</p></div><div className="space-y-1">{itinerary.days.map((day) => <Link key={day.id} href={`/agency/packages/${itinerary.package.id}/itinerary?day=${day.id}`} className={`block rounded-lg border px-3 py-2 text-sm ${activeDayId === day.id ? "bg-secondary text-primary" : "bg-card"}`}><span className="font-medium">Day {day.dayNumber}</span><span className="block truncate text-xs text-muted-foreground">{day.title}</span></Link>)}</div>{itinerary.days.length ? null : <p className="rounded-xl border bg-muted/50 p-3 text-sm text-muted-foreground">Start building this package itinerary by adding Day 1.</p>}<Button className="w-full" disabled={pending} onClick={() => startTransition(async () => { const fd = new FormData(); fd.set("packageId", itinerary.package.id); const result = await addPackageDayAction(fd); if (!result.success) toast.error(result.error); else toast.success(result.message); })}><Plus className="h-4 w-4" /> {pending ? "Adding..." : "Add day"}</Button><Link href={`/agency/packages/${itinerary.package.id}/itinerary/preview`}><Button variant="outline" className="w-full"><Eye className="h-4 w-4" /> Preview</Button></Link><a href="#template"><Button variant="outline" className="w-full"><Save className="h-4 w-4" /> Save as template</Button></a></aside>;
}
