import type { PublicAgencyContext } from "../public.types";

export function AgencyBrandingHeader({ agency, title, description }: { agency: PublicAgencyContext; title: string; description?: string }) {
  return <section className="bg-gray-50 py-12"><div className="mx-auto max-w-7xl px-4"><p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#4F46E5]">{agency.agencyName}</p><h1 className="mt-3 font-heading text-4xl font-semibold">{title}</h1>{description ? <p className="mt-3 max-w-2xl text-muted-foreground">{description}</p> : null}</div></section>;
}
