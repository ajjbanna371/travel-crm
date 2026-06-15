"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

function normalizeDates(value: string) {
  return value.split(/[\n,]/).map((item) => item.trim()).filter(Boolean);
}

function uniqueDates(values: string[]) {
  return Array.from(new Set(values.map((item) => item.trim()).filter(Boolean)));
}

export function PackageAvailableDatesEditor({ value, onChange }: { value: string[]; onChange: (value: string[]) => void }) {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  function addRange() {
    const next = [startDate, endDate].filter(Boolean);
    if (!next.length) return;
    const label = startDate && endDate ? `${startDate} to ${endDate}` : next[0];
    onChange(uniqueDates([...value, label]));
    setStartDate("");
    setEndDate("");
  }

  return (
    <div className="space-y-3">
      <div className="grid gap-3 md:grid-cols-[1fr_1fr_auto]">
        <Input type="date" value={startDate} onChange={(event) => setStartDate(event.target.value)} aria-label="Available start date" />
        <Input type="date" value={endDate} onChange={(event) => setEndDate(event.target.value)} aria-label="Available end date" min={startDate || undefined} />
        <Button type="button" variant="outline" onClick={addRange}>Add Date</Button>
      </div>
      <Textarea
        rows={5}
        value={value.join("\n")}
        onChange={(event) => onChange(uniqueDates(normalizeDates(event.target.value)))}
        placeholder="Optional manual dates or date ranges"
      />
      {value.length ? (
        <div className="flex flex-wrap gap-2">
          {value.map((date) => (
            <button key={date} type="button" className="rounded-full border px-3 py-1 text-xs text-muted-foreground hover:bg-muted" onClick={() => onChange(value.filter((item) => item !== date))}>
              {date} x
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
