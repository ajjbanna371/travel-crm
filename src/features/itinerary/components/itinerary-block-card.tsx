import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function ItineraryBlockCard({ title, description, children, action }: { title: string; description?: string; children: React.ReactNode; action?: React.ReactNode }) {
  return <Card className="rounded-xl"><CardHeader className="flex flex-row items-start justify-between gap-4 p-4"><div><CardTitle className="text-base">{title}</CardTitle>{description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}</div>{action}</CardHeader><CardContent className="p-4 pt-0">{children}</CardContent></Card>;
}
