"use client";

import { Save } from "lucide-react";
import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { updatePackageDayAction } from "../itinerary.actions";
import type { ItineraryDayDetail } from "../itinerary.types";

export function ItineraryDayForm({ day }: { day: ItineraryDayDetail }) {
  const [pending, startTransition] = useTransition();
  return (
    <form className="grid gap-3 md:grid-cols-2" onSubmit={(event) => {
      event.preventDefault();
      const formData = new FormData(event.currentTarget);
      formData.set("dayId", day.id);
      startTransition(async () => {
        const result = await updatePackageDayAction(formData);
        if (!result.success) toast.error(result.error); else toast.success(result.message);
      });
    }}>
      <Field label="Title"><Input name="title" defaultValue={day.title} /></Field>
      <Field label="City"><Input name="city" defaultValue={day.city ?? ""} /></Field>
      <Field label="Location"><Input name="location" defaultValue={day.location ?? ""} /></Field>
      <Field label="Route"><Input name="route" defaultValue={day.route ?? ""} placeholder="Example: Delhi to Agra via Yamuna Expressway" /></Field>
      <div className="grid grid-cols-2 gap-2"><Field label="Start"><Input name="startTime" type="time" defaultValue={day.startTime ?? ""} /></Field><Field label="End"><Input name="endTime" type="time" defaultValue={day.endTime ?? ""} /></Field></div>
      <div className="md:col-span-2"><Field label="Description"><Textarea name="description" rows={5} defaultValue={day.description ?? ""} /></Field></div>
      <div className="md:col-span-2"><Field label="Images"><Textarea name="images" rows={2} defaultValue={(day.images ?? []).join("\n")} placeholder="One image URL per line" /></Field></div>
      <div className="md:col-span-2"><Field label="Videos"><Textarea name="videos" rows={2} defaultValue={(day.videos ?? []).join("\n")} placeholder="One video URL per line" /></Field></div>
      <div className="md:col-span-2"><Button disabled={pending}><Save className="h-4 w-4" /> {pending ? "Saving..." : "Save day"}</Button></div>
    </form>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div><Label>{label}</Label><div className="mt-2">{children}</div></div>;
}
