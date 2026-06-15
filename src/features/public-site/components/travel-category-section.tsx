import { Building2, Camera, Heart, Mountain, Palmtree, Route, ShieldCheck, UsersRound } from "lucide-react";
import { PUBLIC_CATEGORY_LABELS } from "../public.constants";

export function TravelCategorySection() {
  const icons = [Heart, UsersRound, Mountain, ShieldCheck, Building2, Camera, Palmtree, Route];
  return <section id="categories" className="bg-white py-20"><div className="mx-auto max-w-7xl px-4"><div className="max-w-2xl"><h2 className="font-heading text-3xl font-semibold md:text-4xl">Travel categories</h2><p className="mt-3 text-muted-foreground">Choose a trip style and get a plan with the right pace, hotels, transfers, and inclusions.</p></div><div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{Object.entries(PUBLIC_CATEGORY_LABELS).map(([key, label], index) => { const Icon = icons[index % icons.length]; return <div key={key} className="group rounded-2xl border bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-primary/30 hover:shadow-xl"><span className="grid h-11 w-11 place-items-center rounded-xl bg-slate-100 text-primary transition group-hover:bg-primary group-hover:text-white"><Icon className="h-5 w-5" /></span><p className="mt-4 font-semibold">{label}</p><p className="mt-2 text-sm text-muted-foreground">Curated plans for {label.toLowerCase()} travelers.</p></div>; })}</div></div></section>;
}
