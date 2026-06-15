import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function PackagePricingCard({ startingPrice, finalPrice, discount }: { startingPrice?: string | number | null; finalPrice?: string | number | null; discount?: string | number | null }) {
  return <Card className="rounded-xl"><CardHeader className="p-4"><CardTitle className="text-base">Pricing</CardTitle></CardHeader><CardContent className="grid gap-3 p-4 pt-0 text-sm"><Row label="Starting price" value={startingPrice} /><Row label="Final price" value={finalPrice} strong /><Row label="Discount" value={discount ?? 0} /></CardContent></Card>;
}

function Row({ label, value, strong }: { label: string; value?: string | number | null; strong?: boolean }) {
  return <div className="flex items-center justify-between gap-4"><span className="text-muted-foreground">{label}</span><span className={strong ? "font-semibold" : ""}>₹{Number(value ?? 0).toLocaleString("en-IN")}</span></div>;
}
