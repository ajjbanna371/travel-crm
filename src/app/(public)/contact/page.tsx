import { AgencyBrandingHeader } from "@/features/public-site/components/agency-branding-header";
import { ContactInquiryForm } from "@/features/public-site/components/contact-inquiry-form";
import { getPublicAgencyContext } from "@/features/public-site/public.service";

export default async function ContactPage() {
  const agency = await getPublicAgencyContext();
  return <main className="bg-gray-50 pb-16"><AgencyBrandingHeader agency={agency} title="Contact us" description="Call, WhatsApp, or send a message to start planning." /><div className="mx-auto grid max-w-7xl gap-6 px-4 lg:grid-cols-[1fr_1fr]"><div className="rounded-2xl border bg-white p-6 shadow-sm"><h2 className="font-heading text-2xl font-semibold">{agency.agencyName}</h2><div className="mt-5 space-y-3 text-muted-foreground"><p>Phone: {agency.contactPhone || "-"}</p><p>Email: {agency.contactEmail || "-"}</p><p>WhatsApp: {agency.whatsappNumber || "-"}</p><p>Address: {agency.address || "-"}</p></div><div className="mt-6 grid h-60 place-items-center rounded-2xl bg-gray-100 text-muted-foreground">Map placeholder</div></div><ContactInquiryForm /></div></main>;
}
