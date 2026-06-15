"use client";

import { Calculator, CalendarDays, IndianRupee, Package, Percent, UserRound } from "lucide-react";
import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { createQuotationAction, updateQuotationAction } from "../quotations.actions";
import type { Quotation } from "../quotations.types";

type LeadOption = { id: string; name: string; phone: string; email: string | null; destination: string | null; travelDate: Date | null; tripEndDate: Date | null; adults: number; children: number; budget: string | null };
type PackageOption = { id: string; title: string; destination: string; duration: string; finalPrice: string | null; startingPrice: string };

function num(value: unknown) { return Number(value || 0); }
function dateValue(value?: Date | null) { return value ? value.toISOString().slice(0, 10) : ""; }

export function QuotationForm({ quotation, leads, packages, defaultLeadId }: { quotation?: Quotation; leads: LeadOption[]; packages: PackageOption[]; defaultLeadId?: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const initialPackage = quotation?.packageSnapshot && typeof quotation.packageSnapshot === "object" ? (quotation.packageSnapshot as { package?: { id?: string } }).package?.id ?? "" : "";
  const [leadId, setLeadId] = useState(quotation?.leadId ?? defaultLeadId ?? "");
  const [selectedPackageId, setSelectedPackageId] = useState(initialPackage);
  const [packageEstimate, setPackageEstimate] = useState(String(quotation?.packageEstimate ?? ""));
  const [hotelEstimate, setHotelEstimate] = useState(String(quotation?.hotelEstimate ?? ""));
  const [transportEstimate, setTransportEstimate] = useState(String(quotation?.transportEstimate ?? ""));
  const [activityEstimate, setActivityEstimate] = useState(String(quotation?.activityEstimate ?? ""));
  const [taxRate, setTaxRate] = useState(String(quotation?.taxRate ?? "5"));
  const [discount, setDiscount] = useState(String(quotation?.discount ?? ""));
  const [markup, setMarkup] = useState(String(quotation?.markup ?? ""));
  const lead = leads.find((item) => item.id === leadId);
  const selectedPackage = packages.find((item) => item.id === selectedPackageId);
  const subtotal = num(packageEstimate) + num(hotelEstimate) + num(transportEstimate) + num(activityEstimate);
  const taxAmount = subtotal * (num(taxRate) / 100);
  const finalPrice = Math.max(0, subtotal + taxAmount + num(markup) - num(discount));
  const defaultItems = useMemo(() => {
    const items = quotation?.lineItems ?? [];
    return items.filter((item) => !["PACKAGE", "HOTEL", "TRANSPORT", "ACTIVITY"].includes(String(item.type))).slice(0, 4);
  }, [quotation]);

  function applyPackage(id: string) {
    setSelectedPackageId(id);
    const pkg = packages.find((item) => item.id === id);
    if (pkg) setPackageEstimate(String(pkg.finalPrice ?? pkg.startingPrice ?? ""));
  }

  function submit(formData: FormData) {
    if (quotation) formData.set("id", quotation.id);
    formData.set("leadId", leadId);
    formData.set("selectedPackageId", selectedPackageId);
    startTransition(async () => {
      const result = quotation ? await updateQuotationAction(formData) : await createQuotationAction(formData);
      if (!result.success) { toast.error(result.error); return; }
      toast.success(result.message);
      router.push(`/agency/quotations/${result.data?.id ?? quotation?.id}`);
    });
  }

  return <form action={submit} className="space-y-4">
    <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
      <div className="space-y-4">
        <Card className="rounded-xl"><CardHeader className="p-4"><CardTitle className="text-base">Lead and Trip Snapshot</CardTitle></CardHeader><CardContent className="grid gap-4 p-4 pt-0 md:grid-cols-2">
          <Field label="Lead" icon={UserRound}><Select value={leadId} onChange={(event) => setLeadId(event.currentTarget.value)} required><option value="">Select lead</option>{leads.map((item) => <option key={item.id} value={item.id}>{item.name} - {item.destination || item.phone}</option>)}</Select></Field>
          <Field label="Package estimate source" icon={Package}><Select value={selectedPackageId} onChange={(event) => applyPackage(event.currentTarget.value)}><option value="">No package</option>{packages.map((item) => <option key={item.id} value={item.id}>{item.title} - Rs. {Number(item.finalPrice ?? item.startingPrice).toLocaleString("en-IN")}</option>)}</Select></Field>
          <Read label="Customer" value={lead ? `${lead.name} · ${lead.phone}` : "-"} />
          <Read label="Trip" value={lead ? `${lead.destination || "-"} · ${lead.adults} adults, ${lead.children} children` : "-"} />
          <Read label="Travel dates" value={lead ? [lead.travelDate?.toLocaleDateString("en-IN"), lead.tripEndDate?.toLocaleDateString("en-IN")].filter(Boolean).join(" to ") || "-" : "-"} />
          <Read label="Selected package" value={selectedPackage ? `${selectedPackage.title} · ${selectedPackage.duration}` : "Snapshot will store custom estimate only."} />
        </CardContent></Card>
        <Card className="rounded-xl"><CardHeader className="p-4"><CardTitle className="text-base">Estimate</CardTitle></CardHeader><CardContent className="grid gap-4 p-4 pt-0 md:grid-cols-2">
          <Field label="Package estimate" icon={IndianRupee}><Input name="packageEstimate" type="number" min="0" step="0.01" value={packageEstimate} onChange={(e) => setPackageEstimate(e.currentTarget.value)} /></Field>
          <Field label="Hotel estimate" icon={IndianRupee}><Input name="hotelEstimate" type="number" min="0" step="0.01" value={hotelEstimate} onChange={(e) => setHotelEstimate(e.currentTarget.value)} /></Field>
          <Field label="Transport estimate" icon={IndianRupee}><Input name="transportEstimate" type="number" min="0" step="0.01" value={transportEstimate} onChange={(e) => setTransportEstimate(e.currentTarget.value)} /></Field>
          <Field label="Activity estimate" icon={IndianRupee}><Input name="activityEstimate" type="number" min="0" step="0.01" value={activityEstimate} onChange={(e) => setActivityEstimate(e.currentTarget.value)} /></Field>
          <Field label="Tax %" icon={Percent}><Input name="taxRate" type="number" min="0" max="100" step="0.01" value={taxRate} onChange={(e) => setTaxRate(e.currentTarget.value)} /></Field>
          <Field label="Discount" icon={IndianRupee}><Input name="discount" type="number" min="0" step="0.01" value={discount} onChange={(e) => setDiscount(e.currentTarget.value)} /></Field>
          <Field label="Markup" icon={IndianRupee}><Input name="markup" type="number" min="0" step="0.01" value={markup} onChange={(e) => setMarkup(e.currentTarget.value)} /></Field>
          <Field label="Expires at" icon={CalendarDays}><Input name="expiresAt" type="date" defaultValue={dateValue(quotation?.expiresAt)} /></Field>
        </CardContent></Card>
        <Card className="rounded-xl"><CardHeader className="p-4"><CardTitle className="text-base">Additional Items and Notes</CardTitle></CardHeader><CardContent className="space-y-3 p-4 pt-0">
          {[0, 1, 2, 3].map((index) => <div key={index} className="grid gap-2 md:grid-cols-[150px_1fr_160px]"><Select name="itemType" defaultValue={String(defaultItems[index]?.type ?? "OTHER")}><option value="OTHER">Other</option><option value="PACKAGE">Package</option><option value="HOTEL">Hotel</option><option value="TRANSPORT">Transport</option><option value="ACTIVITY">Activity</option></Select><Input name="itemDescription" defaultValue={defaultItems[index]?.description ?? ""} placeholder="Additional line item" /><Input name="itemAmount" type="number" min="0" step="0.01" defaultValue={defaultItems[index]?.amount ?? ""} /></div>)}
          <Textarea name="notes" rows={4} defaultValue={quotation?.notes ?? ""} placeholder="Terms, exclusions, payment notes, or validity remarks." />
        </CardContent></Card>
      </div>
      <Card className="h-fit rounded-xl"><CardHeader className="p-4"><CardTitle className="flex items-center gap-2 text-base"><Calculator className="h-4 w-4" /> Final Price</CardTitle></CardHeader><CardContent className="space-y-3 p-4 pt-0 text-sm">
        <Price label="Subtotal" value={subtotal} /><Price label="Tax" value={taxAmount} /><Price label="Markup" value={num(markup)} /><Price label="Discount" value={-num(discount)} /><div className="border-t pt-3"><Price label="Final price" value={finalPrice} strong /></div>
        <Button className="w-full" disabled={pending}>{pending ? "Saving..." : quotation ? "Update quotation" : "Create quotation"}</Button>
        <Button type="button" variant="outline" className="w-full" onClick={() => router.back()}>Cancel</Button>
      </CardContent></Card>
    </div>
  </form>;
}

function Field({ label, children, icon: Icon }: { label: string; children: React.ReactNode; icon: React.ComponentType<{ className?: string }> }) {
  return <div><Label>{label}</Label><div className="relative mt-2"><Icon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><div className="[&>input]:pl-9 [&>select]:pl-9">{children}</div></div></div>;
}
function Read({ label, value }: { label: string; value: string }) { return <div className="rounded-lg border p-3 text-sm"><p className="text-xs text-muted-foreground">{label}</p><p className="mt-1 font-medium">{value}</p></div>; }
function Price({ label, value, strong }: { label: string; value: number; strong?: boolean }) { return <div className="flex justify-between gap-3"><span className="text-muted-foreground">{label}</span><span className={strong ? "text-lg font-semibold" : "font-medium"}>Rs. {value.toLocaleString("en-IN", { maximumFractionDigits: 2 })}</span></div>; }
