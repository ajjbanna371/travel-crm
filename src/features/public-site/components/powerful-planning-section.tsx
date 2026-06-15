import Link from "next/link";
import { ArrowRight, BadgeIndianRupee, BedDouble, CalendarRange, Car, FileText, MapPinned, PlusCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

const features = [
  { title: "Full tour quotation", text: "Get a detailed estimate with package, hotel, transport, activities, tax, discount, markup, and final price.", icon: FileText },
  { title: "Day-wise plan", text: "Every day can include route, hotel, activity, transport, images, and special notes.", icon: CalendarRange },
  { title: "Hotel and room clarity", text: "Review hotel name, category, room type, check-in and check-out expectations before confirmation.", icon: BedDouble },
  { title: "Transport estimate", text: "Pickup, drop, vehicle category, distance, tolls, state taxes, and extras can be planned upfront.", icon: Car },
  { title: "Flexible add-ons", text: "Add meals, sightseeing, adventure activities, guide, permits, upgrades, and custom requests.", icon: PlusCircle },
  { title: "Budget control", text: "Adjust the plan around your budget while keeping inclusions and exclusions transparent.", icon: BadgeIndianRupee }
];

export function PowerfulPlanningSection() {
  return (
    <section className="bg-white py-20">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 lg:grid-cols-[0.85fr_1.15fr] lg:items-center">
        <div>
          <p className="mb-3 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-sm font-medium text-emerald-700"><MapPinned className="h-4 w-4" /> More than a package list</p>
          <h2 className="font-heading text-3xl font-semibold md:text-4xl">Plan, quote, revise, and confirm your complete tour in one flow.</h2>
          <p className="mt-4 leading-7 text-muted-foreground">Share your dates, passenger count, destination, and budget. The team can prepare a proper quotation with day-wise details, hotels, transport, activities, taxes, discounts, extras, and a final payable estimate.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/custom-package-request"><Button size="lg">Request quotation <ArrowRight className="h-4 w-4" /></Button></Link>
            <Link href="/packages"><Button size="lg" variant="outline">Browse trips</Button></Link>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {features.map(({ title, text, icon: Icon }) => (
            <article key={title} className="rounded-2xl border bg-slate-50 p-5 shadow-sm">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-white text-primary shadow-sm"><Icon className="h-5 w-5" /></span>
              <h3 className="mt-4 font-semibold">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
