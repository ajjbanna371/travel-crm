import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CustomizationStatusBadge } from "./customization-status-badge";
import { CustomizationTypeBadge } from "./customization-type-badge";

export function CustomizationDetailCard({ row }: { row: any }) {
  return (
    <Card className="rounded-xl">
      <CardHeader><CardTitle>Request overview</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <CustomizationStatusBadge status={row.customization.status} />
          {row.customization.requestType.split(",").map((type: string) => <CustomizationTypeBadge key={type} type={type} />)}
        </div>
        <div className="grid gap-3 text-sm md:grid-cols-2">
          <p><span className="text-muted-foreground">Customer:</span> {row.customer.name} · {row.customer.mobile}</p>
          <p><span className="text-muted-foreground">Booking:</span> {row.booking.bookingNumber}</p>
          <p><span className="text-muted-foreground">Package:</span> {row.package?.title ?? "Custom package"}</p>
          <p><span className="text-muted-foreground">Submitted:</span> {row.customization.createdAt.toLocaleDateString("en-IN")}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href={`/agency/bookings/${row.booking.id}`}><Button variant="outline">Open booking</Button></Link>
          {row.package ? <Link href={`/agency/packages/${row.package.id}`}><Button variant="outline">Open package</Button></Link> : null}
        </div>
      </CardContent>
    </Card>
  );
}
