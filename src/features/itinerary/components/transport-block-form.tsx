"use client";

import { Save } from "lucide-react";
import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { upsertTransportAction } from "../itinerary.actions";
import type { Transport, VehicleCategoryOption } from "../itinerary.types";

export function TransportBlockForm({ packageId, dayId, transport, vehicles }: { packageId: string; dayId: string; transport?: Transport | null; vehicles: VehicleCategoryOption[] }) {
  const [pending, startTransition] = useTransition();
  return <form className="grid gap-3 md:grid-cols-2" onSubmit={(event) => { event.preventDefault(); const fd = new FormData(event.currentTarget); fd.set("packageId", packageId); fd.set("dayId", dayId); startTransition(async () => { const result = await upsertTransportAction(fd); if (!result.success) toast.error(result.error); else toast.success(result.message); }); }}><Field label="Pickup"><Input name="pickupLocation" defaultValue={transport?.pickupLocation ?? ""} /></Field><Field label="Drop"><Input name="dropLocation" defaultValue={transport?.dropLocation ?? ""} /></Field><Field label="Vehicle"><Select name="vehicleCategoryId" defaultValue={transport?.vehicleCategoryId ?? ""}><option value="">Select vehicle</option>{vehicles.map((vehicle) => <option key={vehicle.id} value={vehicle.id}>{vehicle.name} · {vehicle.seatingCapacity} seats</option>)}</Select></Field><Field label="Distance"><Input name="distance" defaultValue={transport?.distance ?? ""} /></Field><Field label="Approx travel time"><Input name="approxTravelTime" defaultValue={transport?.approxTravelTime ?? ""} /></Field><div className="md:col-span-2"><Button size="sm" disabled={pending}><Save className="h-4 w-4" /> {pending ? "Saving..." : "Save transport"}</Button></div></form>;
}
function Field({ label, children }: { label: string; children: React.ReactNode }) { return <div><Label>{label}</Label><div className="mt-2">{children}</div></div>; }
