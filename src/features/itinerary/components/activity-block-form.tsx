"use client";

import { Plus, Save } from "lucide-react";
import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ACTIVITY_TYPES } from "../itinerary.constants";
import { addActivityAction, updateActivityAction } from "../itinerary.actions";
import type { Activity } from "../itinerary.types";

export function ActivityBlockForm({ packageId, dayId, activity }: { packageId: string; dayId: string; activity?: Activity }) {
  const [pending, startTransition] = useTransition();
  return (
    <form className="grid gap-3 md:grid-cols-2" onSubmit={(event) => {
      event.preventDefault();
      const formData = new FormData(event.currentTarget);
      formData.set("packageId", packageId);
      formData.set("dayId", dayId);
      if (activity) formData.set("activityId", activity.id);
      startTransition(async () => {
        const result = activity ? await updateActivityAction(formData) : await addActivityAction(formData);
        if (!result.success) toast.error(result.error); else toast.success(result.message);
      });
    }}>
      <Field label="Name"><Input name="name" defaultValue={activity?.name ?? ""} required /></Field>
      <Field label="Type"><Select name="type" defaultValue={activity?.type ?? ""}><option value="">Select type</option>{ACTIVITY_TYPES.map((item) => <option key={item}>{item}</option>)}</Select></Field>
      <Field label="Location"><Input name="location" defaultValue={activity?.location ?? ""} /></Field>
      <div className="grid grid-cols-2 gap-2"><Field label="Start"><Input name="startTime" type="time" defaultValue={activity?.startTime ?? ""} /></Field><Field label="End"><Input name="endTime" type="time" defaultValue={activity?.endTime ?? ""} /></Field></div>
      <Field label="Price"><Input name="price" type="number" defaultValue={activity?.price ?? ""} /></Field>
      <Field label="Image URL"><Input name="imageUrl" defaultValue={activity?.imageUrl ?? ""} /></Field>
      <label className="flex items-center gap-2 text-sm"><input name="isIncluded" type="checkbox" defaultChecked={activity?.isIncluded ?? true} /> Included</label>
      <div className="md:col-span-2"><Field label="Description"><Textarea name="description" rows={3} defaultValue={activity?.description ?? ""} /></Field></div>
      <div className="md:col-span-2"><Button size="sm" disabled={pending}>{activity ? <Save className="h-4 w-4" /> : <Plus className="h-4 w-4" />} {pending ? "Saving..." : activity ? "Save activity" : "Add activity"}</Button></div>
    </form>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div><Label>{label}</Label><div className="mt-2">{children}</div></div>;
}
