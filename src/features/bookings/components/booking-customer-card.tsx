import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { BookingDetail } from "../bookings.types";
export function BookingCustomerCard({ booking }: { booking: BookingDetail }) { const c = booking.customer; return <Card className="rounded-xl"><CardHeader className="p-4"><CardTitle className="text-base">Customer</CardTitle></CardHeader><CardContent className="space-y-2 p-4 pt-0 text-sm"><p className="font-medium">{c.name}</p><p className="text-muted-foreground">{c.mobile} · {c.email || "No email"}</p><p className="text-muted-foreground">WhatsApp: {c.whatsapp || c.mobile}</p><Link href={`/agency/customers/${c.id}`}><Button size="sm" variant="outline">Open customer</Button></Link></CardContent></Card>; }
