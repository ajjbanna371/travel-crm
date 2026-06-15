"use client";

import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { CustomItineraryHotelRow, CustomItineraryHotelsSection } from "../custom-itinerary.types";

function uid() {
  return globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2);
}

export function blankHotelRow(): CustomItineraryHotelRow {
  return {
    id: uid(),
    city: "",
    basic3Star: "",
    threeStar: "",
    basic4Star: "",
    fourStar: ""
  };
}

export function HotelsOfferedEditor({ value, onChange }: { value: CustomItineraryHotelsSection; onChange: (value: CustomItineraryHotelsSection) => void }) {
  const section = {
    heading: value.heading || "Hotels Offered",
    rows: value.rows || []
  };

  function updateRow(id: string, patch: Partial<CustomItineraryHotelRow>) {
    onChange({ ...section, rows: section.rows.map((row) => row.id === id ? { ...row, ...patch } : row) });
  }

  return (
    <section className="space-y-3 rounded-xl border bg-card p-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-2">
          <Label>Hotel section heading</Label>
          <Input className="max-w-sm font-semibold" value={section.heading} onChange={(event) => onChange({ ...section, heading: event.target.value })} />
        </div>
        <Button type="button" size="sm" variant="outline" onClick={() => onChange({ ...section, rows: [...section.rows, blankHotelRow()] })}>
          <Plus className="h-4 w-4" /> Add hotel
        </Button>
      </div>
      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-[900px] border-collapse text-sm">
          <thead>
            <tr className="border-b">
              <th colSpan={6} className="px-3 py-4 text-center font-heading text-xl font-semibold">{section.heading || "Hotels Offered"}</th>
            </tr>
            <tr className="border-b bg-muted/40 text-left">
              <th className="w-[18%] border-r px-3 py-2 font-semibold">City</th>
              <th className="w-[20%] border-r px-3 py-2 font-semibold">Basic 3 Star</th>
              <th className="w-[20%] border-r px-3 py-2 font-semibold">3 Star</th>
              <th className="w-[20%] border-r px-3 py-2 font-semibold">Basic 4 Star</th>
              <th className="w-[20%] border-r px-3 py-2 font-semibold">4 Star</th>
              <th className="w-12 px-3 py-2" aria-label="Actions" />
            </tr>
          </thead>
          <tbody>
            {section.rows.map((row) => (
              <tr key={row.id} className="border-b last:border-b-0">
                <td className="border-r p-2 align-top">
                  <Input className="font-semibold" value={row.city} onChange={(event) => updateRow(row.id, { city: event.target.value })} placeholder="Delhi" />
                </td>
                <td className="border-r p-2 align-top">
                  <Input value={row.basic3Star} onChange={(event) => updateRow(row.id, { basic3Star: event.target.value })} placeholder="Hotel Emerald" />
                </td>
                <td className="border-r p-2 align-top">
                  <Input value={row.threeStar} onChange={(event) => updateRow(row.id, { threeStar: event.target.value })} placeholder="Hotel Vedas Heritage" />
                </td>
                <td className="border-r p-2 align-top">
                  <Input value={row.basic4Star} onChange={(event) => updateRow(row.id, { basic4Star: event.target.value })} placeholder="Hotel The Lalit" />
                </td>
                <td className="border-r p-2 align-top">
                  <Input value={row.fourStar} onChange={(event) => updateRow(row.id, { fourStar: event.target.value })} placeholder="Hotel Le Meridien" />
                </td>
                <td className="p-2 align-top">
                  <Button type="button" variant="ghost" size="icon" onClick={() => onChange({ ...section, rows: section.rows.filter((item) => item.id !== row.id) })} aria-label="Remove hotel">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </td>
              </tr>
            ))}
            {section.rows.length === 0 ? <tr><td colSpan={6} className="p-6 text-center text-muted-foreground">Add city rows and hotel names by hotel type.</td></tr> : null}
          </tbody>
        </table>
      </div>
    </section>
  );
}
