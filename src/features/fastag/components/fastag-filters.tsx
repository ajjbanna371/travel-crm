import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";

export function FastagFilters({ params }: { params: Record<string, string | undefined> }) {
  return <form className="grid gap-3 rounded-xl border bg-card p-4 md:grid-cols-4"><Input name="search" placeholder="Search FASTag, provider, vehicle..." defaultValue={params.search} className="md:col-span-2" /><Select name="active" defaultValue={params.active ?? ""}><option value="">All statuses</option><option value="true">Active</option><option value="false">Inactive</option></Select><div className="flex gap-2"><Button>Filter</Button><Link href="/agency/fastag"><Button type="button" variant="outline">Reset</Button></Link></div></form>;
}
