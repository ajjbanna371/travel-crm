import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { PACKAGE_CATEGORIES, PACKAGE_STATUSES } from "../packages.constants";

export function PackageFilters({ params }: { params: Record<string, string | undefined> }) {
  return (
    <form className="grid gap-3 rounded-xl border bg-card p-4 md:grid-cols-4 xl:grid-cols-8">
      <Input name="search" placeholder="Search packages..." defaultValue={params.search} className="md:col-span-2" />
      <Select name="status" defaultValue={params.status ?? ""}><option value="">All statuses</option>{PACKAGE_STATUSES.map((item) => <option key={item} value={item}>{item}</option>)}</Select>
      <Select name="category" defaultValue={params.category ?? ""}><option value="">All categories</option>{PACKAGE_CATEGORIES.map((item) => <option key={item} value={item}>{item}</option>)}</Select>
      <Select name="featured" defaultValue={params.featured ?? ""}><option value="">Featured/all</option><option value="true">Featured</option><option value="false">Not featured</option></Select>
      <Input name="priceMin" type="number" placeholder="Min price" defaultValue={params.priceMin} />
      <Input name="priceMax" type="number" placeholder="Max price" defaultValue={params.priceMax} />
      <Input name="daysMin" type="number" placeholder="Min days" defaultValue={params.daysMin} />
      <Input name="daysMax" type="number" placeholder="Max days" defaultValue={params.daysMax} />
      <Input name="from" type="date" defaultValue={params.from} />
      <Input name="to" type="date" defaultValue={params.to} />
      <div className="flex gap-2 md:col-span-4 xl:col-span-8">
        <Button>Apply filters</Button>
        <Link href="/agency/packages"><Button type="button" variant="outline">Reset</Button></Link>
      </div>
    </form>
  );
}
