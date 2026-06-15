"use client";

import { Save, Trash2 } from "lucide-react";
import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { deleteStayAction, upsertStayAction } from "../itinerary.actions";
import type { Stay } from "../itinerary.types";

export function StayBlockForm({ packageId, dayId, stay }: { packageId: string; dayId: string; stay?: Stay | null }) {
  const [pending, startTransition] = useTransition();
  return <form className="grid gap-3 md:grid-cols-2" onSubmit={(event) => { event.preventDefault(); const fd = new FormData(event.currentTarget); fd.set("packageId", packageId); fd.set("dayId", dayId); startTransition(async () => { const result = await upsertStayAction(fd); if (!result.success) toast.error(result.error); else toast.success(result.message); }); }}><Field label="Hotel"><Input name="hotelName" defaultValue={stay?.hotelName ?? ""} /></Field><Field label="Category"><Input name="hotelCategory" defaultValue={stay?.hotelCategory ?? ""} /></Field><Field label="Room type"><Input name="roomType" defaultValue={stay?.roomType ?? ""} /></Field><div className="grid grid-cols-2 gap-2"><Field label="Check-in"><Input name="checkInTime" type="time" defaultValue={stay?.checkInTime ?? ""} /></Field><Field label="Check-out"><Input name="checkOutTime" type="time" defaultValue={stay?.checkOutTime ?? ""} /></Field></div><label className="flex items-center gap-2 text-sm"><input name="isIncluded" type="checkbox" defaultChecked={stay?.isIncluded ?? true} /> Included</label><div className="md:col-span-2"><Field label="Images"><Textarea name="images" rows={2} defaultValue={(stay?.images ?? []).join("\n")} /></Field></div><div className="flex gap-2 md:col-span-2"><Button size="sm" disabled={pending}><Save className="h-4 w-4" /> {pending ? "Saving..." : "Save stay"}</Button>{stay ? <Button type="button" size="sm" variant="outline" disabled={pending} onClick={() => startTransition(async () => { const fd = new FormData(); fd.set("packageId", packageId); fd.set("stayId", stay.id); const result = await deleteStayAction(fd); if (!result.success) toast.error(result.error); else toast.success(result.message); })}><Trash2 className="h-4 w-4" /> Delete</Button> : null}</div></form>;
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div><Label>{label}</Label><div className="mt-2">{children}</div></div>;
}
