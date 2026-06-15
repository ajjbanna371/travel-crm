import { CalendarDays, IndianRupee, MapPin, Search, Timer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function DestinationSearch({ compact = false }: { compact?: boolean }) {
  return <form action="/packages" className={`grid gap-3 rounded-2xl border bg-white p-3 shadow-lg ${compact ? "md:grid-cols-5" : "md:grid-cols-[1.2fr_1fr_1fr_1fr_auto]"}`}><Field icon={<MapPin className="h-4 w-4" />}><Input name="search" placeholder="Where to?" /></Field><Field icon={<CalendarDays className="h-4 w-4" />}><Input name="date" type="date" /></Field><Field icon={<Timer className="h-4 w-4" />}><Input name="daysMax" type="number" placeholder="Max days" /></Field><Field icon={<IndianRupee className="h-4 w-4" />}><Input name="priceMax" type="number" placeholder="Budget" /></Field><Button><Search className="h-4 w-4" /> Search</Button></form>;
}
function Field({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) { return <div className="relative"><span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">{icon}</span><div className="[&_input]:pl-9">{children}</div></div>; }
