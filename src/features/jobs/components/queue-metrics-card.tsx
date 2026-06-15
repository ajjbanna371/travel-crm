import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function QueueMetricsCard({ title, value }: { title: string; value: number | string }) {
  return (
    <Card className="rounded-lg">
      <CardHeader className="p-4 pb-2"><CardTitle className="text-sm text-muted-foreground">{title}</CardTitle></CardHeader>
      <CardContent className="p-4 pt-0"><p className="text-2xl font-semibold">{value}</p></CardContent>
    </Card>
  );
}
