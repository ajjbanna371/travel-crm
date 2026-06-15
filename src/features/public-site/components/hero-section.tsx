import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BadgeCheck, CalendarCheck2, MapPinned, ShieldCheck, Sparkles, UsersRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DestinationSearch } from "./destination-search";
import type { PublicAgencyContext } from "../public.types";

export function HeroSection({ agency }: { agency: PublicAgencyContext }) {
  return (
    <section className="relative min-h-[calc(100vh-4rem)] overflow-hidden">
      <Image src={agency.branding.heroImageUrl} alt={agency.agencyName} fill priority className="object-cover" />
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(6,18,38,0.84),rgba(6,18,38,0.45),rgba(6,18,38,0.18))]" />
      <div className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-white to-transparent" />
      <div className="relative mx-auto flex min-h-[calc(100vh-4rem)] max-w-7xl flex-col justify-end px-4 pb-8 pt-24">
        <div className="max-w-4xl text-white">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/12 px-4 py-2 text-sm font-medium backdrop-blur">
            <Sparkles className="h-4 w-4 text-amber-300" />
            Tailor-made holidays with real travel experts
          </div>
          <h1 className="max-w-4xl font-heading text-4xl font-semibold leading-tight md:text-6xl lg:text-7xl">{agency.branding.heroTitle}</h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-white/88 md:text-xl">{agency.branding.heroSubtitle}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/packages"><Button size="lg">Explore packages <ArrowRight className="h-4 w-4" /></Button></Link>
            <Link href="/custom-package-request"><Button size="lg" variant="secondary">Build my trip</Button></Link>
            {agency.whatsappNumber ? <a href={`https://wa.me/${agency.whatsappNumber.replace(/\D/g, "")}?text=${encodeURIComponent(`Hi, I want a custom quotation from ${agency.agencyName}.`)}`} target="_blank" rel="noreferrer"><Button size="lg" variant="outline" className="border-white/40 bg-white/10 text-white hover:bg-white/20">WhatsApp expert</Button></a> : null}
          </div>
          <div className="mt-8 grid max-w-3xl gap-3 text-sm sm:grid-cols-3">
            <HeroStat icon={<MapPinned className="h-4 w-4" />} value="Handpicked" label="destinations" />
            <HeroStat icon={<CalendarCheck2 className="h-4 w-4" />} value="Day-wise" label="travel planning" />
            <HeroStat icon={<ShieldCheck className="h-4 w-4" />} value="Verified" label="hotel and transport" />
          </div>
        </div>
        <div className="mt-8 grid gap-4 lg:grid-cols-[1fr_320px]">
          <DestinationSearch />
          <div className="rounded-2xl border border-white/40 bg-white/95 p-4 shadow-xl">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-50 text-emerald-700"><BadgeCheck className="h-5 w-5" /></span>
              <div>
                <p className="font-semibold">Complete tour quotation</p>
                <p className="text-sm text-muted-foreground">Hotels, transport, activities, taxes, and extras included.</p>
              </div>
            </div>
            <div className="mt-4 flex items-center gap-3 rounded-xl bg-slate-50 p-3 text-sm text-muted-foreground">
              <UsersRound className="h-4 w-4 text-primary" />
              Share dates and budget. We prepare the right itinerary.
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function HeroStat({ icon, value, label }: { icon: React.ReactNode; value: string; label: string }) {
  return <div className="flex items-center gap-3 rounded-2xl border border-white/20 bg-white/12 p-3 backdrop-blur"><span className="grid h-9 w-9 place-items-center rounded-xl bg-white/15">{icon}</span><p><span className="block font-semibold">{value}</span><span className="text-white/75">{label}</span></p></div>;
}
