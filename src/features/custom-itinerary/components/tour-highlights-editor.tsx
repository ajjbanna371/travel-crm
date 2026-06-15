"use client";

import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { CustomItineraryHighlight } from "../custom-itinerary.types";

function uid() {
  return globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2);
}

export function blankTourHighlight(): CustomItineraryHighlight {
  return { id: uid(), city: "", placesToVisit: "" };
}

export function TourHighlightsEditor({ highlights, onChange }: { highlights: CustomItineraryHighlight[]; onChange: (highlights: CustomItineraryHighlight[]) => void }) {
  function updateHighlight(id: string, patch: Partial<CustomItineraryHighlight>) {
    onChange(highlights.map((highlight) => highlight.id === id ? { ...highlight, ...patch } : highlight));
  }

  return (
    <section className="space-y-3 rounded-xl border bg-card p-4">
      <div className="flex justify-end">
        <Button type="button" size="sm" variant="outline" onClick={() => onChange([...highlights, blankTourHighlight()])}><Plus className="h-4 w-4" /> Add city</Button>
      </div>
      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-[680px] border-collapse text-sm">
          <thead>
            <tr className="border-b">
              <th colSpan={3} className="px-3 py-4 text-center font-heading text-xl font-semibold">Tour Highlights</th>
            </tr>
            <tr className="border-b bg-muted/40 text-left">
              <th className="w-1/4 border-r px-3 py-2 font-semibold">City</th>
              <th className="px-3 py-2 font-semibold">Places to visit</th>
              <th className="w-12 px-3 py-2" aria-label="Actions" />
            </tr>
          </thead>
          <tbody>
            {highlights.map((highlight) => (
              <tr key={highlight.id} className="border-b last:border-b-0">
                <td className="border-r p-2 align-top">
                  <Input className="font-semibold" value={highlight.city} onChange={(event) => updateHighlight(highlight.id, { city: event.target.value })} placeholder="Jaipur" />
                </td>
                <td className="p-2 align-top">
                  <Textarea className="min-h-16" value={highlight.placesToVisit} onChange={(event) => updateHighlight(highlight.id, { placesToVisit: event.target.value })} placeholder="Amer Fort, City Palace, Jaigarh fort, Jantar Mantar, Nahargarh Fort" />
                </td>
                <td className="p-2 align-top">
                  <Button type="button" variant="ghost" size="icon" onClick={() => onChange(highlights.filter((item) => item.id !== highlight.id))} aria-label="Remove city"><Trash2 className="h-4 w-4" /></Button>
                </td>
              </tr>
            ))}
            {highlights.length === 0 ? <tr><td colSpan={3} className="p-6 text-center text-muted-foreground">Add city rows and places to visit.</td></tr> : null}
          </tbody>
        </table>
      </div>
    </section>
  );
}
