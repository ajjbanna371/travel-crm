"use client";

import { Save } from "lucide-react";
import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { saveItineraryAsTemplateAction } from "../itinerary.actions";

export function ItineraryTemplateDialog({ packageId }: { packageId: string }) {
  const [pending, startTransition] = useTransition();
  return <form id="template" className="space-y-3 rounded-xl border bg-card p-4" onSubmit={(event) => { event.preventDefault(); const fd = new FormData(event.currentTarget); fd.set("packageId", packageId); startTransition(async () => { const result = await saveItineraryAsTemplateAction(fd); if (!result.success) toast.error(result.error); else toast.success(result.message); }); }}><p className="font-medium">Save itinerary as template</p><Input name="name" placeholder="Template name" required /><Textarea name="description" rows={3} placeholder="Description" /><Button disabled={pending}><Save className="h-4 w-4" /> {pending ? "Saving..." : "Save template"}</Button></form>;
}
