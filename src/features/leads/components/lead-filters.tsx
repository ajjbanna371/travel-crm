import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { formatLeadEnumLabel, LEAD_SOURCES, LEAD_STATUSES } from "../leads.constants";
export function LeadFilters({ params, staff }: { params: Record<string, string | undefined>; staff: { id: string; name: string }[] }) {
  return <form className="grid gap-3 rounded-2xl border bg-card p-4 md:grid-cols-4 xl:grid-cols-7"><Input name="search" placeholder="Search leads..." defaultValue={params.search} className="md:col-span-2" /><Select name="status" defaultValue={params.status ?? ""}><option value="">All statuses</option>{LEAD_STATUSES.map((v) => <option key={v} value={v}>{formatLeadEnumLabel(v)}</option>)}</Select><Select name="source" defaultValue={params.source ?? ""}><option value="">All sources</option>{LEAD_SOURCES.map((v) => <option key={v} value={v}>{formatLeadEnumLabel(v)}</option>)}</Select><Select name="assignedTo" defaultValue={params.assignedTo ?? ""}><option value="">All staff</option>{staff.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</Select><Input name="destination" placeholder="Destination" defaultValue={params.destination} /><Input name="travelFrom" type="date" defaultValue={params.travelFrom} /><Input name="travelTo" type="date" defaultValue={params.travelTo} /><div className="flex gap-2 md:col-span-4 xl:col-span-7"><Button>Apply filters</Button><Link href="/agency/leads"><Button type="button" variant="outline">Reset</Button></Link></div></form>;
}
