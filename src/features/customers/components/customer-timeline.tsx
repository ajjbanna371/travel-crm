import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type TimelineEvent = { id: string; action: string; createdAt: Date; oldValues: Record<string, unknown> | null; newValues: Record<string, unknown> | null };

export function CustomerTimeline({ events }: { events: TimelineEvent[] }) {
  return <Card className="rounded-2xl"><CardHeader className="p-4"><CardTitle className="text-base">Timeline</CardTitle></CardHeader><CardContent className="p-4 pt-0">{events.length ? <div className="space-y-3">{events.map((event) => <div key={event.id} className="border-l-2 border-primary/30 pl-3 text-sm"><p className="font-medium">{event.action}</p><p className="text-xs text-muted-foreground">{event.createdAt.toLocaleString("en-IN")}</p></div>)}</div> : <div className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">Timeline events will appear as this customer is updated.</div>}</CardContent></Card>;
}
