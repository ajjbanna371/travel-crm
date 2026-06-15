import Link from "next/link";
import { ArrowRight, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export function PublicCtaSection() {
  return <section className="bg-primary py-20 text-white"><div className="mx-auto grid max-w-7xl gap-8 px-4 lg:grid-cols-[1fr_auto] lg:items-center"><div><p className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-sm font-medium text-white/85"><MessageCircle className="h-4 w-4" /> Quick custom quotation</p><h2 className="max-w-3xl font-heading text-3xl font-semibold md:text-5xl">Tell us your destination, dates, and budget. Get a complete tour plan.</h2><p className="mt-4 max-w-2xl text-white/82">We can prepare a detailed quotation with day-wise itinerary, hotels, activities, transport, taxes, discounts, extras, and final price.</p></div><div className="flex flex-wrap gap-3"><Link href="/custom-package-request"><Button size="lg" variant="secondary">Request custom package <ArrowRight className="h-4 w-4" /></Button></Link><Link href="/contact"><Button size="lg" variant="outline" className="border-white/40 bg-white/10 text-white hover:bg-white/20">Contact expert</Button></Link></div></div></section>;
}
