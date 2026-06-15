import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCustomizationRequestDetails } from "../customizations.service";

export function CustomizationRequestCard({ details }: { details: Record<string, unknown> }) {
  const rows = formatCustomizationRequestDetails(details);
  return (
    <Card className="rounded-xl">
      <CardHeader><CardTitle>Customer request details</CardTitle></CardHeader>
      <CardContent>
        {rows.length ? <div className="grid gap-2 text-sm">{rows.map((row) => <p key={row} className="rounded-lg bg-muted px-3 py-2">{row}</p>)}</div> : <p className="text-sm text-muted-foreground">No request details were provided.</p>}
      </CardContent>
    </Card>
  );
}
