import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";

export function GpsFilters({ params }: { params: Record<string, string | undefined> }) {
  return <form className="grid gap-3 rounded-xl border bg-card p-4 md:grid-cols-4"><Input name="search" placeholder="Search device, provider, vehicle..." defaultValue={params.search} className="md:col-span-2" /><Select name="active" defaultValue={params.active ?? ""}><option value="">All providers</option><option value="true">Active providers</option><option value="false">Inactive providers</option></Select><div className="flex gap-2"><Button>Filter</Button><Link href="/agency/gps"><Button type="button" variant="outline">Reset</Button></Link></div></form>;
}
