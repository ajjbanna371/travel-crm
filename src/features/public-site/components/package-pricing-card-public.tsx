import Link from "next/link";
import { MessageCircle, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { PublicAgencyContext, PublicPackage } from "../public.types";

export function PackagePricingCardPublic({ pkg, agency }: { pkg: PublicPackage; agency: PublicAgencyContext }) {
  const wa = agency.whatsappNumber ? `https://wa.me/${agency.whatsappNumber.replace(/\D/g, "")}?text=${encodeURIComponent(`Hi, I am interested in the ${pkg.title} package.`)}` : null;
  return <aside className="sticky top-24 rounded-2xl border bg-white p-5 shadow-xl"><p className="text-sm text-muted-foreground">Starting from</p><p className="mt-1 text-3xl font-semibold">₹{Number(pkg.finalPrice ?? 0).toLocaleString("en-IN")}</p>{pkg.discount ? <p className="text-sm text-emerald-600">Save ₹{Number(pkg.discount).toLocaleString("en-IN")}</p> : null}<div className="mt-4 space-y-2 text-sm text-muted-foreground"><p>{pkg.days} days · {pkg.nights} nights</p><p>{pkg.availableDates?.length ? `Available: ${pkg.availableDates.slice(0, 3).join(", ")}` : "Flexible dates available"}</p></div><div className="mt-5 space-y-2"><Link href={`/packages/${pkg.slug}/book`}><Button className="w-full">Book now</Button></Link><Link href={`/packages/${pkg.slug}/customize`}><Button className="w-full" variant="outline"><SlidersHorizontal className="h-4 w-4" /> Customize package</Button></Link>{wa ? <a href={wa} target="_blank" rel="noreferrer"><Button className="w-full" variant="outline"><MessageCircle className="h-4 w-4" /> WhatsApp</Button></a> : null}</div></aside>;
}
