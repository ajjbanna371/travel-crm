import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Quotation } from "../quotations.types";
import { QuotationStatusBadge } from "./quotation-status-badge";

export function QuotationDetail({ quotation }: { quotation: Quotation }) {
  const customer = quotation.customerSnapshot as Record<string, unknown>;
  const trip = quotation.tripSnapshot as Record<string, unknown>;
  const pkg = quotation.packageSnapshot as { package?: Record<string, unknown>; days?: SnapshotDay[] } | null;
  return <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
    <div className="space-y-4">
      <Card className="rounded-xl"><CardHeader className="p-4"><CardTitle className="text-base">Customer and Trip Snapshot</CardTitle></CardHeader><CardContent className="grid gap-3 p-4 pt-0 md:grid-cols-2">
        <Row label="Customer" value={String(customer.name ?? "-")} /><Row label="Phone" value={String(customer.phone ?? "-")} /><Row label="Email" value={String(customer.email ?? "-")} /><Row label="Destination" value={String(trip.destination ?? "-")} /><Row label="Travel date" value={String(trip.travelDate ?? "-")} /><Row label="Guests" value={`${trip.adults ?? 0} adults, ${trip.children ?? 0} children`} />
      </CardContent></Card>
      <Card className="rounded-xl"><CardHeader className="p-4"><CardTitle className="text-base">Snapshot Package</CardTitle></CardHeader><CardContent className="p-4 pt-0 text-sm">{pkg?.package ? <div className="space-y-2"><p className="font-medium">{String(pkg.package.title ?? "-")}</p><p className="text-muted-foreground">{String(pkg.package.destination ?? "-")} · {String(pkg.package.duration ?? "-")}</p><p className="text-muted-foreground">{[pkg.package.startLocation, pkg.package.endLocation].filter(Boolean).join(" to ") || "Route not added"}</p></div> : <p className="text-muted-foreground">No package selected. This quotation is based on custom estimates.</p>}</CardContent></Card>
      <Card className="rounded-xl"><CardHeader className="p-4"><CardTitle className="text-base">Day-wise Tour Details</CardTitle></CardHeader><CardContent className="space-y-3 p-4 pt-0">{pkg?.days?.length ? pkg.days.map((item) => <DaySnapshot key={String(item.day?.id ?? item.day?.dayNumber)} item={item} />) : <p className="text-sm text-muted-foreground">No day-wise package snapshot stored for this quotation.</p>}</CardContent></Card>
      <Card className="rounded-xl"><CardHeader className="p-4"><CardTitle className="text-base">Line Items</CardTitle></CardHeader><CardContent className="space-y-2 p-4 pt-0">{quotation.lineItems.map((item, index) => <div key={`${item.type}-${index}`} className="flex justify-between gap-4 rounded-lg border p-3 text-sm"><span>{item.description}</span><span className="font-medium">Rs. {Number(item.amount).toLocaleString("en-IN")}</span></div>)}</CardContent></Card>
    </div>
    <Card className="h-fit rounded-xl"><CardHeader className="p-4"><CardTitle className="flex items-center justify-between gap-3 text-base">{quotation.quotationNumber}<QuotationStatusBadge status={quotation.status} /></CardTitle></CardHeader><CardContent className="space-y-3 p-4 pt-0 text-sm">
      <Price label="Package" value={quotation.packageEstimate} /><Price label="Hotel" value={quotation.hotelEstimate} /><Price label="Transport" value={quotation.transportEstimate} /><Price label="Activity" value={quotation.activityEstimate} /><Price label="Subtotal" value={quotation.subtotal} /><Price label={`Tax (${quotation.taxRate}%)`} value={quotation.taxAmount} /><Price label="Markup" value={quotation.markup} /><Price label="Discount" value={-Number(quotation.discount)} /><div className="border-t pt-3"><Price label="Final Price" value={quotation.finalPrice} strong /></div>
      <Row label="Revision" value={String(quotation.revisionNumber)} /><Row label="Sent" value={quotation.sentAt?.toLocaleString("en-IN") ?? "-"} /><Row label="Expires" value={quotation.expiresAt?.toLocaleDateString("en-IN") ?? "-"} />
    </CardContent></Card>
  </div>;
}

type SnapshotDay = {
  day?: Record<string, unknown>;
  stay?: Record<string, unknown> | null;
  transport?: Record<string, unknown> | null;
  activities?: Array<Record<string, unknown>>;
};

function DaySnapshot({ item }: { item: SnapshotDay }) {
  const day = item.day ?? {};
  const images = Array.isArray(day.images) ? day.images.filter(Boolean).map(String) : [];
  return <div className="space-y-3 rounded-lg border p-3 text-sm">
    <div className="flex flex-wrap items-center justify-between gap-2"><p className="font-medium">Day {String(day.dayNumber ?? "-")}: {String(day.title ?? "-")}</p><p className="text-xs text-muted-foreground">{[day.city, day.location].filter(Boolean).join(" · ")}</p></div>
    <div className="grid gap-2 md:grid-cols-2">
      <Read label="Route" value={String(day.route ?? "-")} />
      <Read label="Time" value={[day.startTime, day.endTime].filter(Boolean).join(" - ") || "-"} />
      <Read label="Hotel" value={item.stay ? [item.stay.hotelName, item.stay.hotelCategory, item.stay.roomType].filter(Boolean).join(" · ") : "-"} />
      <Read label="Transport" value={item.transport ? [item.transport.pickupLocation, item.transport.dropLocation, item.transport.approxTravelTime].filter(Boolean).join(" · ") : "-"} />
    </div>
    {day.description ? <p className="text-muted-foreground">{String(day.description)}</p> : null}
    {item.activities?.length ? <div className="space-y-2"><p className="text-xs font-medium uppercase text-muted-foreground">Activities</p>{item.activities.map((activity, index) => <div key={`${activity.id ?? index}`} className="flex justify-between gap-3 rounded-md bg-muted/40 p-2"><span>{String(activity.name ?? "Activity")}{activity.location ? ` · ${String(activity.location)}` : ""}</span><span>{activity.price ? `Rs. ${Number(activity.price).toLocaleString("en-IN")}` : "Included"}</span></div>)}</div> : null}
    {images.length ? <div className="flex flex-wrap gap-2">{images.slice(0, 6).map((image) => <span key={image} className="max-w-full truncate rounded-md border px-2 py-1 text-xs text-muted-foreground">{image}</span>)}</div> : null}
  </div>;
}

function Row({ label, value }: { label: string; value: string }) { return <div className="flex justify-between gap-4 text-sm"><span className="text-muted-foreground">{label}</span><span className="text-right font-medium">{value}</span></div>; }
function Read({ label, value }: { label: string; value: string }) { return <div><p className="text-xs text-muted-foreground">{label}</p><p className="mt-1 font-medium">{value}</p></div>; }
function Price({ label, value, strong }: { label: string; value: string | number; strong?: boolean }) { return <div className="flex justify-between gap-4"><span className="text-muted-foreground">{label}</span><span className={strong ? "text-lg font-semibold" : "font-medium"}>Rs. {Number(value).toLocaleString("en-IN")}</span></div>; }
