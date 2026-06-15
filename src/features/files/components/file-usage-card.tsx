import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function FileUsageCard({ usedMb, limitMb, count }: { usedMb: number; limitMb: number | null; count: number }) {
  return (
    <Card className="rounded-lg">
      <CardHeader className="p-4 pb-2">
        <CardTitle className="text-sm text-muted-foreground">Storage Usage</CardTitle>
      </CardHeader>
      <CardContent className="space-y-1 p-4 pt-0">
        <p className="text-2xl font-semibold">{usedMb.toFixed(1)} MB</p>
        <p className="text-sm text-muted-foreground">{limitMb ? `of ${limitMb} MB` : "No storage limit configured"}</p>
        <p className="text-xs text-muted-foreground">{count} files</p>
      </CardContent>
    </Card>
  );
}

