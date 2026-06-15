import Image from "next/image";
import Link from "next/link";
import { MapPin, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PUBLIC_CATEGORY_LABELS } from "../public.constants";
import type { PublicAgencyContext, PublicPackage } from "../public.types";

export function PackageDetailHero({ pkg, agency }: { pkg: PublicPackage; agency: PublicAgencyContext }) {
  const wa = agency.whatsappNumber ? `https://wa.me/${agency.whatsappNumber.replace(/\D/g, "")}?text=${encodeURIComponent(`Hi, I am interested in the ${pkg.title} package.`)}` : null;
  return <section className="relative min-h-[520px] overflow-hidden"><Image src={pkg.imageUrl || agency.branding.heroImageUrl} alt={pkg.title} fill priority className="object-cover" /><div className="absolute inset-0 bg-black/40" /><div className="relative mx-auto flex min-h-[520px] max-w-7xl flex-col justify-end px-4 pb-10 text-white"><span className="mb-3 w-fit rounded-full bg-white/90 px-3 py-1 text-sm font-semibold text-foreground">{PUBLIC_CATEGORY_LABELS[pkg.category]}</span><h1 className="max-w-4xl font-heading text-4xl font-semibold md:text-6xl">{pkg.title}</h1><p className="mt-4 flex items-center gap-2 text-lg"><MapPin className="h-5 w-5" /> {pkg.destination} · {pkg.days}D/{pkg.nights}N · ₹{Number(pkg.finalPrice ?? 0).toLocaleString("en-IN")} onwards</p><div className="mt-6 flex gap-3"><Link href={`/packages/${pkg.slug}/book`}><Button size="lg">Book now</Button></Link>{wa ? <a href={wa} target="_blank" rel="noreferrer"><Button size="lg" variant="secondary"><MessageCircle className="h-4 w-4" /> WhatsApp</Button></a> : null}</div></div></section>;
}
