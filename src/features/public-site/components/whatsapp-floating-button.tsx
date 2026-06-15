import { MessageCircle } from "lucide-react";
import type { PublicAgencyContext } from "../public.types";

export function WhatsappFloatingButton({ agency, message }: { agency: PublicAgencyContext; message?: string }) {
  if (!agency.whatsappNumber) return null;
  const url = `https://wa.me/${agency.whatsappNumber.replace(/\D/g, "")}?text=${encodeURIComponent(message || `Hi, I want to plan a trip with ${agency.agencyName}.`)}`;
  return <a href={url} target="_blank" rel="noreferrer" className="fixed bottom-5 right-5 z-50 inline-flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500 text-white shadow-xl transition hover:-translate-y-1" aria-label="WhatsApp"><MessageCircle className="h-6 w-6" /></a>;
}
