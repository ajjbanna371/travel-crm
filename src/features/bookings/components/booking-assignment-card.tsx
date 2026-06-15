import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { BookingDetail } from "../bookings.types";

export function BookingAssignmentCard({ booking }: { booking: BookingDetail }) {
  return (
    <Card className="rounded-xl">
      <CardHeader className="p-4">
        <CardTitle className="text-base">Booking Assignment</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-4 p-4 pt-0 text-sm md:grid-cols-2">
        <Info label="Driver" value={booking.assignedDriverName ? `${booking.assignedDriverName}${booking.assignedDriverMobile ? ` - ${booking.assignedDriverMobile}` : ""}` : "Not assigned"} />
        <Info label="Vehicle" value={booking.assignedVehicleName ? `${booking.assignedVehicleName}${booking.assignedVehicleNumber ? ` - ${booking.assignedVehicleNumber}` : ""}` : "Not assigned"} />
        <Info label="Tour package" value={booking.package?.title ?? "No tour package selected"} />
        <div>
          <p className="text-muted-foreground">Custom itinerary</p>
          {booking.customItinerary ? (
            <div className="mt-1 space-y-2">
              <p className="font-medium">{booking.customItinerary.title}</p>
              <p className="text-muted-foreground">{booking.customItinerary.duration || "Duration not added"}{booking.customItinerary.destinationCovered ? ` - ${booking.customItinerary.destinationCovered}` : ""}</p>
              <Link href={`/agency/custom-itineraries/${booking.customItinerary.id}`}>
                <Button size="sm" variant="outline">Open itinerary</Button>
              </Link>
            </div>
          ) : <p className="mt-1 font-medium">No custom itinerary selected</p>}
        </div>
      </CardContent>
    </Card>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return <div><p className="text-muted-foreground">{label}</p><p className="mt-1 font-medium">{value}</p></div>;
}
