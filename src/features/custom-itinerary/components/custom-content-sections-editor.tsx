"use client";

import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { CrmRichTextEditor } from "@/components/forms/crm-rich-text-editor";
import type { CustomItineraryContentSection } from "../custom-itinerary.types";

const addonTitles = [
  "Inclusions",
  "Exclusions",
  "Important Note",
  "The Vehicle Classification",
  "Hotel Classification",
  "Terms & Conditions",
  "Important Points to Remember and Note",
  "Meals",
  "Itinerary Changes",
  "Condition of Travel",
  "Transport",
  "Identity Proofs",
  "Optional Tours",
  "Cancellation Policy",
  "Why Choose Us?"
];

function uid() {
  return globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2);
}

export function blankContentSection(title = "Custom Addon"): CustomItineraryContentSection {
  return { id: uid(), title, contentHtml: "" };
}

export function defaultContentSections(): CustomItineraryContentSection[] {
  return [blankContentSection("Inclusions"), blankContentSection("Exclusions")];
}

export function CustomContentSectionsEditor({ sections, onChange }: { sections: CustomItineraryContentSection[]; onChange: (sections: CustomItineraryContentSection[]) => void }) {
  const availableTitles = addonTitles.filter((title) => !sections.some((section) => section.title.trim().toLowerCase() === title.toLowerCase()));
  const [selectedTitle, setSelectedTitle] = useState(availableTitles[0] ?? "Custom Addon");
  const selectedFeature = selectedTitle === "Custom Addon" || availableTitles.includes(selectedTitle) ? selectedTitle : availableTitles[0] ?? "Custom Addon";

  function updateSection(id: string, patch: Partial<CustomItineraryContentSection>) {
    onChange(sections.map((section) => section.id === id ? { ...section, ...patch } : section));
  }

  function addSection(title: string) {
    onChange([...sections, blankContentSection(title)]);
  }

  return (
    <section className="space-y-4 rounded-xl border bg-card p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-semibold">Inclusions, Exclusions & Addons</p>
          <p className="mt-1 text-xs text-muted-foreground">Optional rich-text sections for proposal notes and policies.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Select className="h-9 w-[240px]" value={selectedFeature} onChange={(event) => setSelectedTitle(event.target.value)}>
            {availableTitles.map((title) => <option key={title} value={title}>{title}</option>)}
            <option value="Custom Addon">Custom Addon</option>
          </Select>
          <Button type="button" size="sm" onClick={() => addSection(selectedFeature)}>
            <Plus className="h-4 w-4" /> More features
          </Button>
        </div>
      </div>
      <div className="space-y-4">
        {sections.map((section) => (
          <article key={section.id} className="space-y-3 rounded-lg border p-3">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div className="min-w-0 flex-1 space-y-2">
                <Label>Section heading</Label>
                <Input value={section.title} onChange={(event) => updateSection(section.id, { title: event.target.value })} placeholder="Inclusions" />
              </div>
              <Button type="button" variant="outline" size="sm" onClick={() => onChange(sections.filter((item) => item.id !== section.id))}>
                <Trash2 className="h-4 w-4" /> Remove
              </Button>
            </div>
            <CrmRichTextEditor
              rows={8}
              value={section.contentHtml}
              onChange={(event) => updateSection(section.id, { contentHtml: event.target.value })}
              placeholder="Add bullets, notes, terms, policy text, or any custom addon content."
            />
          </article>
        ))}
        {sections.length === 0 ? (
          <div className="grid min-h-32 place-items-center rounded-lg border bg-muted/30 p-6 text-center text-sm text-muted-foreground">
            Add optional inclusions, exclusions, terms, notes, or custom addon sections.
          </div>
        ) : null}
      </div>
    </section>
  );
}
