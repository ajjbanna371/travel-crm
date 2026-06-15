import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PackageCardPublic } from "./package-card-public";
import { PublicEmptyState } from "./public-empty-state";
import type { PublicPackage } from "../public.types";

export function FeaturedPackages({ packages }: { packages: PublicPackage[] }) {
  return <section id="packages" className="bg-slate-50 py-20"><div className="mx-auto max-w-7xl px-4"><div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between"><div><p className="mb-3 inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary"><Sparkles className="h-4 w-4" /> Best selling plans</p><h2 className="font-heading text-3xl font-semibold md:text-4xl">Featured packages</h2><p className="mt-3 max-w-2xl text-muted-foreground">Ready-to-book routes with space for custom hotels, transport, add-ons, and complete quotation support.</p></div><Link href="/packages"><Button variant="outline">View all <ArrowRight className="h-4 w-4" /></Button></Link></div>{packages.length ? <div className="grid gap-5 md:grid-cols-3">{packages.map((pkg) => <PackageCardPublic key={pkg.id} pkg={pkg} />)}</div> : <PublicEmptyState text="No travel packages are available right now." />}</div></section>;
}
