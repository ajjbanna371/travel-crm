import { Card, CardContent } from "@/components/ui/card";
import { BookingStatusBadge } from "./booking-status-badge";
import { PaymentStatusBadge } from "./payment-status-badge";
import { TripStatusBadge } from "./trip-status-badge";
import type { BookingDetail } from "../bookings.types";
export function BookingProfileCard({ booking }: { booking: BookingDetail }) { return <Card className="rounded-xl"><CardContent className="flex flex-col gap-3 p-4 md:flex-row md:items-center md:justify-between"><div><p className="text-sm text-muted-foreground">Booking Number</p><h2 className="text-2xl font-semibold">{booking.bookingNumber}</h2></div><div className="flex flex-wrap gap-2"><BookingStatusBadge status={booking.bookingStatus} /><PaymentStatusBadge status={booking.paymentStatus} /><TripStatusBadge status={booking.tripStatus} /></div></CardContent></Card>; }
