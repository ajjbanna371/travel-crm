"use client";

import { Building2, CalendarDays, CarFront, FileText, Globe, Hash, Landmark, Mail, MapPin, MessageCircle, Phone, PenLine, Plus, QrCode, Signature, Trash2, UploadCloud, UserRound, Users } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { createProformaInvoiceAction, updateProformaInvoiceAction } from "../proforma-invoices.actions";
import type { ProformaInvoiceDetails, ProformaItem } from "../proforma-invoices.types";

type CustomerOption = { id: string; name: string; mobile: string; email: string | null };
type LeadOption = { id: string; name: string; phone: string; email: string | null; travelDate: string | null; tripEndDate: string | null; persons: number };
type InitialInvoice = {
  id?: string;
  customerId?: string | null;
  leadId?: string | null;
  companyName: string;
  tripId: string;
  items: ProformaItem[];
  details: ProformaInvoiceDetails;
};

export function ProformaInvoiceForm({ customers, leads, initial }: { customers: CustomerOption[]; leads: LeadOption[]; initial: InitialInvoice }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [items, setItems] = useState<ProformaItem[]>(initial.items.length ? initial.items : [{ serialNo: 1, description: "", amount: 0 }]);
  const total = items.reduce((sum, item) => sum + Number(item.amount || 0), 0);
  const details = initial.details ?? {};

  function setItem(index: number, key: keyof ProformaItem, value: string) {
    setItems((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, [key]: key === "description" ? value : Number(value || 0) } : item));
  }

  function addItem() {
    setItems((current) => [...current, { serialNo: current.length + 1, description: "", amount: 0 }]);
  }

  function removeItem(index: number) {
    setItems((current) => current.filter((_, itemIndex) => itemIndex !== index).map((item, itemIndex) => ({ ...item, serialNo: itemIndex + 1 })));
  }

  function setNamedInput(name: string, value: string) {
    const input = document.querySelector<HTMLInputElement | HTMLTextAreaElement>(`[name="${name}"]`);
    if (input) input.value = value;
  }

  function setNamedSelect(name: string, value: string) {
    const select = document.querySelector<HTMLSelectElement>(`select[name="${name}"]`);
    if (select) select.value = value;
  }

  function applyCustomer(customerId: string) {
    const customer = customers.find((item) => item.id === customerId);
    if (!customer) return;
    setNamedSelect("leadId", "");
    setNamedInput("customerContactNo", customer.mobile);
    setNamedInput("customerEmail", customer.email ?? "");
  }

  function applyLead(leadId: string) {
    const lead = leads.find((item) => item.id === leadId);
    if (!lead) return;
    setNamedSelect("customerId", "");
    setNamedInput("customerContactNo", lead.phone);
    setNamedInput("customerEmail", lead.email ?? "");
    setNamedInput("noOfGuests", String(lead.persons));
    setNamedInput("tripStartDate", lead.travelDate ?? "");
    setNamedInput("tripEndDate", lead.tripEndDate ?? "");
  }

  function submit(formData: FormData) {
    startTransition(async () => {
      formData.delete("serialNo");
      formData.delete("description");
      formData.delete("amount");
      items.forEach((item, index) => {
        formData.append("serialNo", String(index + 1));
        formData.append("description", item.description);
        formData.append("amount", String(item.amount));
      });
      const result = initial.id ? await updateProformaInvoiceAction(formData) : await createProformaInvoiceAction(formData);
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      if (!result.data) {
        toast.error("Proforma invoice was saved, but the invoice ID was not returned.");
        return;
      }
      toast.success(result.message);
      router.push(`/agency/proforma-invoices/${result.data.id}`);
    });
  }

  return (
    <form action={submit} className="space-y-6">
      {initial.id ? <input type="hidden" name="id" value={initial.id} /> : null}
      <Card className="rounded-xl">
        <CardHeader className="p-4"><CardTitle className="text-base">Proforma Invoice Details</CardTitle></CardHeader>
        <CardContent className="grid gap-4 p-4 pt-0 md:grid-cols-3">
          <Field label="Company Name" icon={Building2} name="companyName" value={initial.companyName} placeholder="Agency or company name" required />
          <Field label="Trip ID" icon={Hash} name="tripId" value={initial.tripId} placeholder="TRIP-20260611-91034" required />
          <Field label="Billing No." icon={Hash} name="billingNo" value={details.billingNo ?? ""} placeholder="06" />
          <Field label="Billing Date" icon={CalendarDays} name="billingDate" value={details.billingDate ?? ""} type="date" />
          <Field label="Trip Start Date" icon={CalendarDays} name="tripStartDate" value={details.tripStartDate ?? ""} type="date" />
          <Field label="Trip End Date" icon={CalendarDays} name="tripEndDate" value={details.tripEndDate ?? ""} type="date" />
        </CardContent>
      </Card>

      <Card className="rounded-xl">
        <CardHeader className="p-4"><CardTitle className="text-base">Billing For Customer or Lead</CardTitle></CardHeader>
        <CardContent className="grid gap-4 p-4 pt-0 md:grid-cols-2">
          <div>
            <Label>Customer / Client</Label>
            <div className="relative mt-2">
              <UserRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Select name="customerId" defaultValue={initial.customerId ?? ""} className="pl-9" onChange={(event) => applyCustomer(event.currentTarget.value)}>
                <option value="">No customer selected</option>
              {customers.map((customer) => (
                <option key={customer.id} value={customer.id}>{customer.name} - {customer.mobile}</option>
              ))}
              </Select>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">Use this for saved customers. Basic details prefill from Add Customer.</p>
          </div>
          <div>
            <Label>Lead</Label>
            <div className="relative mt-2">
              <UserRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Select name="leadId" defaultValue={initial.leadId ?? ""} className="pl-9" onChange={(event) => applyLead(event.currentTarget.value)}>
                <option value="">No lead selected</option>
              {leads.map((lead) => (
                <option key={lead.id} value={lead.id}>{lead.name} - {lead.phone}</option>
              ))}
              </Select>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">Use this for leads. Contact, guests, and trip dates prefill from Add Lead.</p>
          </div>
        </CardContent>
      </Card>

      <Card className="rounded-xl">
        <CardHeader className="p-4"><CardTitle className="text-base">Agency Header</CardTitle></CardHeader>
        <CardContent className="grid gap-4 p-4 pt-0 md:grid-cols-3">
          <Field label="Agency Name" icon={Building2} name="agencyName" value={details.agencyName ?? initial.companyName} placeholder="Agency display name" />
          <Field label="GST Number" icon={Hash} name="agencyGstNumber" value={details.agencyGstNumber} placeholder="GST number" />
          <Field label="Logo URL" icon={Building2} name="agencyLogoUrl" value={details.agencyLogoUrl} placeholder="https://..." />
          <Field label="City" icon={MapPin} name="agencyCity" value={details.agencyCity} placeholder="City" />
          <Field label="State" icon={MapPin} name="agencyState" value={details.agencyState} placeholder="State" />
          <Field label="Pincode" icon={Hash} name="agencyPincode" value={details.agencyPincode} placeholder="Pincode" />
          <Field label="Phone Number" icon={Phone} name="agencyPhone" value={details.agencyPhone} placeholder="+91 98765 43210" />
          <Field label="WhatsApp Number" icon={MessageCircle} name="agencyWhatsapp" value={details.agencyWhatsapp} placeholder="+91 98765 43210" />
          <Field label="Business / Normal Mail" icon={Mail} name="agencyEmail" value={details.agencyEmail} placeholder="billing@agency.com" />
          <Field label="Website" icon={Globe} name="agencyWebsite" value={details.agencyWebsite} placeholder="https://agency.com" />
          <div className="md:col-span-2">
            <Label>Agency Address</Label>
            <div className="relative mt-2">
              <MapPin className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Textarea name="agencyAddress" defaultValue={details.agencyAddress ?? ""} className="min-h-20 pl-9" placeholder="Full agency address" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="rounded-xl">
        <CardHeader className="p-4"><CardTitle className="text-base">Party / Customer Details</CardTitle></CardHeader>
        <CardContent className="grid gap-4 p-4 pt-0 md:grid-cols-3">
          <Field label="Customer Contact No." icon={Phone} name="customerContactNo" value={details.customerContactNo} placeholder="Customer phone" />
          <Field label="Customer Mail ID" icon={Mail} name="customerEmail" value={details.customerEmail} placeholder="Customer email" />
          <Field label="No. of Guest" icon={Users} name="noOfGuests" value={details.noOfGuests} placeholder="2" />
          <Field label="Assigned Vehicle No." icon={CarFront} name="assignedVehicleNo" value={details.assignedVehicleNo} placeholder="Vehicle number" />
          <Field label="Party GST No. (optional)" icon={Hash} name="partyGstNo" value={details.partyGstNo} placeholder="Party GST number" />
          <Field label="Driver Name" icon={UserRound} name="driverName" value={details.driverName} placeholder="Driver name" />
        </CardContent>
      </Card>

      <Card className="rounded-xl">
        <CardHeader className="flex-row items-center justify-between p-4">
          <CardTitle className="text-base">S.no., Description and Amount</CardTitle>
          <Button type="button" variant="outline" size="sm" onClick={addItem}><Plus className="h-4 w-4" /> Add row</Button>
        </CardHeader>
        <CardContent className="space-y-3 p-4 pt-0">
          {items.map((item, index) => (
            <div key={index} className="grid gap-3 rounded-lg border p-3 md:grid-cols-[80px_1fr_180px_auto]">
              <div>
                <Label>S.no.</Label>
                <div className="relative mt-2">
                  <Hash className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input value={index + 1} readOnly className="pl-9" />
                </div>
              </div>
              <div>
                <Label>Description</Label>
                <div className="relative mt-2">
                  <FileText className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Textarea value={item.description} onChange={(event) => setItem(index, "description", event.target.value)} className="min-h-20 pl-9" placeholder="Services, route, hotel, transport, meals, etc." required />
                </div>
              </div>
              <div>
                <Label>Amount (INR)</Label>
                <div className="relative mt-2">
                  <Landmark className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input type="number" min="0" step="0.01" value={item.amount} onChange={(event) => setItem(index, "amount", event.target.value)} className="pl-9" placeholder="0.00" required />
                </div>
              </div>
              <div className="flex items-end">
                <Button type="button" variant="outline" size="icon" disabled={items.length === 1} onClick={() => removeItem(index)} aria-label="Remove row">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
          <div className="flex justify-end rounded-lg bg-muted p-4 text-lg font-semibold">Total: INR {total.toLocaleString("en-IN")}</div>
        </CardContent>
      </Card>

      <Card className="rounded-xl">
        <CardHeader className="p-4"><CardTitle className="text-base">GST, Bank, QR and Signature</CardTitle></CardHeader>
        <CardContent className="grid gap-4 p-4 pt-0 md:grid-cols-3">
          <Field label="Taxable Amount (blank uses line total)" icon={Landmark} name="taxableAmount" value={details.taxableAmount == null ? "" : String(details.taxableAmount)} type="number" step="0.01" placeholder="Leave blank to use total" />
          <Field label="SGST Rate (%)" icon={Hash} name="sgstRate" value={details.sgstRate == null ? "6" : String(details.sgstRate)} type="number" step="0.01" placeholder="6" />
          <Field label="CGST Rate (%)" icon={Hash} name="cgstRate" value={details.cgstRate == null ? "6" : String(details.cgstRate)} type="number" step="0.01" placeholder="6" />
          <Field label="Bank Name" icon={Landmark} name="bankName" value={details.bankName} placeholder="Bank name" />
          <Field label="Bank Account Number" icon={Landmark} name="bankAccountNumber" value={details.bankAccountNumber} placeholder="Account number" />
          <Field label="Bank IFSC Code" icon={Hash} name="bankIfscCode" value={details.bankIfscCode} placeholder="IFSC code" />
          <Field label="Bank Branch Location" icon={MapPin} name="bankBranchLocation" value={details.bankBranchLocation} placeholder="Branch location" />
          <div>
            <Label>QR Code (optional)</Label>
            <div className="relative mt-2">
              <QrCode className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input type="file" name="qrImage" accept="image/png,image/jpeg,image/webp" className="pl-9" />
            </div>
            <input type="hidden" name="existingQrImageUrl" value={details.qrImageUrl ?? ""} />
            {details.qrImageUrl ? <p className="mt-1 text-xs text-muted-foreground">Existing QR will be kept unless a new file is uploaded.</p> : null}
          </div>
          <div>
            <Label>Authorised Signature Upload</Label>
            <div className="relative mt-2">
              <PenLine className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input type="file" name="signatureImage" accept="image/png,image/jpeg,image/webp" className="pl-9" />
            </div>
            <input type="hidden" name="existingSignatureImageUrl" value={details.signatureImageUrl ?? ""} />
            {details.signatureImageUrl ? <p className="mt-1 text-xs text-muted-foreground">Existing signature will be kept unless a new file is uploaded.</p> : null}
          </div>
          <div className="md:col-span-3">
            <Label>Terms and Conditions</Label>
            <div className="relative mt-2">
              <FileText className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Textarea name="termsAndConditions" defaultValue={details.termsAndConditions ?? ""} className="min-h-28 pl-9" placeholder="Add payment terms, GST terms, and service conditions." />
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex gap-2">
        <Button disabled={pending}>{pending ? "Saving..." : initial.id ? "Update Proforma" : "Generate Proforma"}</Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
      </div>
    </form>
  );
}

function Field({
  label,
  icon: Icon,
  name,
  value,
  type = "text",
  step,
  placeholder,
  required
}: {
  label: string;
  icon?: React.ComponentType<{ className?: string }>;
  name: string;
  value?: string | number;
  type?: string;
  step?: string;
  placeholder?: string;
  required?: boolean;
}) {
  return (
    <div>
      <Label>{label}</Label>
      <div className="relative mt-2">
        {Icon ? <Icon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /> : null}
        <Input name={name} type={type} step={step} defaultValue={value ?? ""} className={Icon ? "pl-9" : ""} placeholder={placeholder} required={required} />
      </div>
    </div>
  );
}
