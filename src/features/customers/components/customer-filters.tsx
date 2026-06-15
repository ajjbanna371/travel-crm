import Link from "next/link";
import { RotateCcw, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { CUSTOMER_STATUSES, CUSTOMER_TYPES, LEAD_SOURCES } from "../customers.constants";

export function CustomerFilters({ params }: { params: Record<string, string | undefined> }) {
  return (
    <form className="grid gap-3 rounded-2xl border bg-card p-4 md:grid-cols-4 xl:grid-cols-8">
      <Input name="search" placeholder="Search customers..." defaultValue={params.search} className="md:col-span-2" />
      <Select name="status" defaultValue={params.status ?? ""}><option value="">All statuses</option>{CUSTOMER_STATUSES.map((item) => <option key={item} value={item}>{item}</option>)}</Select>
      <Select name="customerType" defaultValue={params.customerType ?? ""}><option value="">All types</option>{CUSTOMER_TYPES.map((item) => <option key={item} value={item}>{item}</option>)}</Select>
      <Select name="leadSource" defaultValue={params.leadSource ?? ""}><option value="">All sources</option>{LEAD_SOURCES.map((item) => <option key={item} value={item}>{item}</option>)}</Select>
      <Input name="city" placeholder="City" defaultValue={params.city} />
      <Input name="from" type="date" defaultValue={params.from} />
      <Input name="to" type="date" defaultValue={params.to} />
      <div className="flex gap-2 md:col-span-4 xl:col-span-8">
        <Button><Search className="h-4 w-4" /> Apply filters</Button>
        <Link href="/agency/customers"><Button type="button" variant="outline"><RotateCcw className="h-4 w-4" /> Reset</Button></Link>
      </div>
    </form>
  );
}
