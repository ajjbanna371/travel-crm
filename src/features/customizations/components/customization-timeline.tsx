import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { CustomizationActivity } from "../customizations.types";

export function CustomizationTimeline({ events }: { events: CustomizationActivity[] }) {
  return (
    <Card className="rounded-xl">
      <CardHeader><CardTitle>Customization timeline</CardTitle></CardHeader>
      <CardContent>
        {events.length ? <div className="space-y-3">{events.map((event) => <div key={event.id} className="border-l-2 border-primary pl-3 text-sm"><p className="font-medium">{event.action.replaceAll("_", " ")}</p><p className="text-muted-foreground">{event.description}</p><p className="text-xs text-muted-foreground">{event.createdAt.toLocaleString("en-IN")}</p></div>)}</div> : <p className="text-sm text-muted-foreground">No timeline activity yet.</p>}
      </CardContent>
    </Card>
  );
}
