import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function CustomizationPriceCard({ booking, priceChange }: { booking: any; priceChange?: string | null }) {
  const current = Number(booking.bookingAmount ?? 0);
  const change = Number(priceChange ?? 0);
  const finalPrice = Math.max(0, current + change);
  return (
    <Card className="rounded-xl">
      <CardHeader><CardTitle>Price adjustment</CardTitle></CardHeader>
      <CardContent className="grid gap-3 text-sm md:grid-cols-3">
        <p><span className="block text-muted-foreground">Current amount</span>₹{current.toLocaleString("en-IN")}</p>
        <p><span className="block text-muted-foreground">Requested change</span>₹{change.toLocaleString("en-IN")}</p>
        <p><span className="block text-muted-foreground">Suggested final</span>₹{finalPrice.toLocaleString("en-IN")}</p>
      </CardContent>
    </Card>
  );
}
