import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { BookingDetail } from "../bookings.types";
export function BookingPackageCard({ booking }: { booking: BookingDetail }) { const p = booking.package; return <Card className="rounded-xl"><CardHeader className="p-4"><CardTitle className="text-base">Package</CardTitle></CardHeader><CardContent className="space-y-2 p-4 pt-0 text-sm">{p ? <><p className="font-medium">{p.title}</p><p className="text-muted-foreground">{p.destination} · {p.duration}</p><p className="text-muted-foreground">₹{Number(p.finalPrice ?? 0).toLocaleString("en-IN")}</p><Link href={`/agency/packages/${p.id}`}><Button size="sm" variant="outline">Open package</Button></Link></> : <p className="text-muted-foreground">Custom booking without package.</p>}</CardContent></Card>; }
