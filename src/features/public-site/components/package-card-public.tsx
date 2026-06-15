import Image from "next/image";
import Link from "next/link";
import { MapPin, Star } from "lucide-react";
import { PUBLIC_CATEGORY_LABELS } from "../public.constants";
import type { PublicPackage } from "../public.types";

export function PackageCardPublic({ pkg }: { pkg: PublicPackage }) {
  return <Link href={`/packages/${pkg.slug}`} className="group block overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-black/5 transition hover:-translate-y-1 hover:shadow-xl"><div className="relative aspect-[4/3] bg-muted">{pkg.imageUrl ? <Image src={pkg.imageUrl} alt={pkg.title} fill className="object-cover transition duration-500 group-hover:scale-105" /> : null}<span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold">{PUBLIC_CATEGORY_LABELS[pkg.category]}</span></div><div className="space-y-2 p-4"><div className="flex items-start justify-between gap-3"><h3 className="font-heading text-lg font-semibold">{pkg.title}</h3><span className="inline-flex items-center gap-1 text-sm"><Star className="h-4 w-4 fill-amber-400 text-amber-400" /> 4.8</span></div><p className="flex items-center gap-1 text-sm text-muted-foreground"><MapPin className="h-4 w-4" /> {pkg.destination}</p><p className="text-sm text-muted-foreground line-clamp-2">{pkg.shortDescription}</p><div className="flex items-end justify-between pt-2"><p className="text-sm text-muted-foreground">{pkg.days}D/{pkg.nights}N</p><p><span className="text-lg font-semibold">₹{Number(pkg.finalPrice ?? 0).toLocaleString("en-IN")}</span><span className="text-xs text-muted-foreground"> onwards</span></p></div></div></Link>;
}
