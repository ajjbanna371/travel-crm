import { BadgeIndianRupee, CheckCircle2, Clock3, FileText, Headphones, Hotel, Map, ShieldCheck } from "lucide-react";
import { WHY_CHOOSE_US } from "../public.constants";

export function WhyChooseUsSection() {
  const extras = [
    { title: "Detailed quotation", text: "Package, hotel, transport, activities, tax, discount, and markup in one place.", icon: FileText },
    { title: "Day-wise itinerary", text: "Routes, hotels, activities, images, and transfers planned per day.", icon: Map },
    { title: "Hotel clarity", text: "Know the hotel category, room type, and inclusions before you confirm.", icon: Hotel },
    { title: "Budget control", text: "Compare estimates and adjust the trip around your comfort range.", icon: BadgeIndianRupee },
    { title: "Support before travel", text: "Fast answers by phone, email, or WhatsApp when your plan changes.", icon: Headphones },
    { title: "Secure process", text: "Transparent terms, inclusions, exclusions, and payment notes.", icon: ShieldCheck }
  ];
  return <section className="bg-slate-950 py-20 text-white"><div className="mx-auto max-w-7xl px-4"><div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr]"><div><p className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-sm font-medium text-white/85"><Clock3 className="h-4 w-4" /> Built for confident planning</p><h2 className="font-heading text-3xl font-semibold md:text-4xl">Why choose us</h2><p className="mt-4 text-white/70">From first inquiry to final quotation, every detail is kept organized so you can choose faster and travel with fewer surprises.</p><div className="mt-6 grid gap-3">{WHY_CHOOSE_US.slice(0, 4).map((item) => <div key={item} className="flex items-center gap-3 text-sm text-white/85"><CheckCircle2 className="h-5 w-5 text-emerald-400" /> {item}</div>)}</div></div><div className="grid gap-4 md:grid-cols-2">{extras.map(({ title, text, icon: Icon }) => <div key={title} className="rounded-2xl border border-white/10 bg-white/7 p-5"><Icon className="h-5 w-5 text-amber-300" /><p className="mt-4 font-semibold">{title}</p><p className="mt-2 text-sm leading-6 text-white/65">{text}</p></div>)}</div></div></div></section>;
}
