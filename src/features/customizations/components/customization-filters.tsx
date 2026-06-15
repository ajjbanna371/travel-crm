import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { CUSTOMIZATION_REQUEST_TYPES, CUSTOMIZATION_STATUSES } from "../customizations.constants";

export function CustomizationFilters({ params }: { params: Record<string, string | undefined> }) {
  return (
    <form className="grid gap-3 rounded-xl border bg-card p-4 md:grid-cols-4 xl:grid-cols-8">
      <Input name="search" placeholder="Search customer, booking, package..." defaultValue={params.search} className="md:col-span-2" />
      <Select name="status" defaultValue={params.status ?? ""}>
        <option value="">All statuses</option>
        {CUSTOMIZATION_STATUSES.map((status) => <option key={status}>{status}</option>)}
      </Select>
      <Select name="requestType" defaultValue={params.requestType ?? ""}>
        <option value="">All request types</option>
        {CUSTOMIZATION_REQUEST_TYPES.map((type) => <option key={type}>{type}</option>)}
      </Select>
      <Select name="pendingOnly" defaultValue={params.pendingOnly ?? ""}>
        <option value="">All requests</option>
        <option value="true">Pending only</option>
      </Select>
      <Input name="travelFrom" type="date" defaultValue={params.travelFrom} />
      <Input name="travelTo" type="date" defaultValue={params.travelTo} />
      <Input name="createdFrom" type="date" defaultValue={params.createdFrom} />
      <Input name="createdTo" type="date" defaultValue={params.createdTo} />
      <div className="flex gap-2 md:col-span-4 xl:col-span-8">
        <Button>Apply filters</Button>
        <Link href="/agency/customizations"><Button type="button" variant="outline">Reset</Button></Link>
      </div>
    </form>
  );
}
