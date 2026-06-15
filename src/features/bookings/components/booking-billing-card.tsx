"use client";

import { Plus, ReceiptText, Trash2, Banknote, FileSignature, MapPin, Users, CarFront, Fuel, Landmark } from "lucide-react";
import { useMemo, useState, useTransition } from "react";
import type { ComponentType, ReactNode } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { updateBookingBillingAction } from "../bookings.actions";
import type { BookingBillingCharge, BookingDetail } from "../bookings.types";

type AgencyBillingProfile = {
  name: string;
  logoUrl: string | null;
  businessEmail: string | null;
  businessPhone: string | null;
  websiteUrl: string | null;
  whatsappNumber: string | null;
  gstNumber: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  bankName: string | null;
  bankAccountNumber: string | null;
  bankIfscCode: string | null;
  bankBranchLocation: string | null;
} | null;

type BillingRow = BookingBillingCharge & { id: string };

function money(value?: number | null) {
  return Number(value ?? 0).toLocaleString("en-IN");
}

function toRows(extraCharges?: BookingBillingCharge[] | null): BillingRow[] {
  const base = extraCharges?.length ? extraCharges : [{ label: "", amount: 0 }];
  return base.map((item) => ({ id: crypto.randomUUID(), label: item.label ?? "", amount: item.amount ?? 0 }));
}

export function BookingBillingCard({ booking, agency }: { booking: BookingDetail; agency: AgencyBillingProfile }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const details = booking.billingDetails ?? {};
  const [rows, setRows] = useState<BillingRow[]>(() => toRows(details.extraCharges));

  const defaults = useMemo(() => ({
    billingNo: details.billingNo ?? booking.bookingNumber,
    billingDate: details.billingDate ?? new Date().toISOString().slice(0, 10),
    packageName: details.packageName ?? booking.package?.title ?? booking.customItinerary?.title ?? "",
    packageDetails: details.packageDetails ?? booking.customItinerary?.destinationCovered ?? "",
    vehicleType: details.vehicleType ?? booking.assignedVehicleName ?? "",
    vehicleName: details.vehicleName ?? booking.assignedVehicleName ?? "",
    vehicleNumber: details.vehicleNumber ?? booking.assignedVehicleNumber ?? "",
    driverName: details.driverName ?? booking.assignedDriverName ?? "",
    travellers: String(details.travellers ?? booking.passengers ?? 1),
    totalKm: String(details.totalKm ?? ""),
    ratePerKm: String(details.ratePerKm ?? ""),
    fastagCharges: String(details.fastagCharges ?? ""),
    stateTaxes: String(details.stateTaxes ?? ""),
    hotelCharges: String(details.hotelCharges ?? ""),
    otherCharges: String(details.otherCharges ?? ""),
    bankName: details.bankName ?? agency?.bankName ?? "",
    bankAccountNumber: details.bankAccountNumber ?? agency?.bankAccountNumber ?? "",
    bankIfscCode: details.bankIfscCode ?? agency?.bankIfscCode ?? "",
    bankBranchLocation: details.bankBranchLocation ?? agency?.bankBranchLocation ?? "",
    signatureImageUrl: details.signatureImageUrl ?? "",
    termsAndConditions: details.termsAndConditions ?? "1. Charges are based on the agreed trip plan and vehicle usage.\n2. Any toll, parking, permit, state tax, hotel, or extra service charge will be billed as applicable.\n3. Payment is subject to the agency terms and booking confirmation."
  }), [agency?.bankAccountNumber, agency?.bankBranchLocation, agency?.bankIfscCode, agency?.bankName, booking.assignedDriverName, booking.assignedVehicleName, booking.assignedVehicleNumber, booking.bookingNumber, booking.customItinerary?.destinationCovered, booking.customItinerary?.title, booking.package?.title, booking.passengers, details.bankAccountNumber, details.bankBranchLocation, details.bankIfscCode, details.bankName, details.billingDate, details.billingNo, details.driverName, details.fastagCharges, details.hotelCharges, details.otherCharges, details.packageDetails, details.packageName, details.ratePerKm, details.signatureImageUrl, details.stateTaxes, details.termsAndConditions, details.totalKm, details.travellers, details.vehicleName, details.vehicleNumber, details.vehicleType]);

  const total = useMemo(() => {
    const extras = rows.reduce((sum, item) => sum + Number(item.amount || 0), 0);
    return (Number(defaults.totalKm || 0) * Number(defaults.ratePerKm || 0)) + Number(defaults.fastagCharges || 0) + Number(defaults.stateTaxes || 0) + Number(defaults.hotelCharges || 0) + Number(defaults.otherCharges || 0) + extras;
  }, [defaults.fastagCharges, defaults.hotelCharges, defaults.otherCharges, defaults.ratePerKm, defaults.stateTaxes, defaults.totalKm, rows]);

  return <Card className="rounded-xl xl:col-span-2">
    <CardHeader className="p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <CardTitle className="text-base">Billing Section</CardTitle>
          <p className="mt-1 text-sm text-muted-foreground">Tour package billing, charges, and payment details.</p>
        </div>
        <div className="rounded-lg border bg-muted px-3 py-2 text-sm">
          Total charges: <span className="font-semibold">₹{money(total)}</span>
        </div>
      </div>
    </CardHeader>
    <CardContent className="space-y-6 p-4 pt-0">
      <form onSubmit={(event) => {
        event.preventDefault();
        const fd = new FormData(event.currentTarget);
        fd.set("bookingId", booking.id);
        startTransition(async () => {
          const result = await updateBookingBillingAction(fd);
          if (!result.success) {
            toast.error(result.error);
            return;
          }
          toast.success(result.message);
          router.refresh();
        });
      }} className="space-y-6">
        <div className="grid gap-4 md:grid-cols-2">
          <Field icon={ReceiptText} label="Billing no.">
            <Input name="billingNo" defaultValue={defaults.billingNo} placeholder="Bill number" />
          </Field>
          <Field icon={ReceiptText} label="Billing date">
            <Input name="billingDate" type="date" defaultValue={defaults.billingDate} />
          </Field>
          <Field icon={ReceiptText} label="Tour package name">
            <Input name="packageName" defaultValue={defaults.packageName} placeholder="Package or tour name" />
          </Field>
          <Field icon={MapPin} label="Package details">
            <Input name="packageDetails" defaultValue={defaults.packageDetails} placeholder="Route, itinerary, or trip notes" />
          </Field>
          <Field icon={CarFront} label="Vehicle type">
            <Input name="vehicleType" defaultValue={defaults.vehicleType} placeholder="SUV, Sedan, Tempo, Bus" />
          </Field>
          <Field icon={CarFront} label="Vehicle name / number">
            <Input name="vehicleName" defaultValue={defaults.vehicleName} placeholder="Vehicle model or name" />
          </Field>
          <Field icon={CarFront} label="Vehicle number">
            <Input name="vehicleNumber" defaultValue={defaults.vehicleNumber} placeholder="Registration number" />
          </Field>
          <Field icon={Users} label="Number of travellers">
            <Input name="travellers" type="number" min="0" defaultValue={defaults.travellers} placeholder="Travellers" />
          </Field>
          <Field icon={Users} label="Driver name">
            <Input name="driverName" defaultValue={defaults.driverName} placeholder="Driver name" />
          </Field>
        </div>

        <div className="rounded-xl border p-4">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h3 className="font-semibold">Charges</h3>
              <p className="text-sm text-muted-foreground">Add trip charges and optional extras.</p>
            </div>
            <Button type="button" variant="outline" size="sm" onClick={() => setRows((current) => [...current, { id: crypto.randomUUID(), label: "", amount: 0 }])}><Plus className="mr-2 h-4 w-4" /> Add charge</Button>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            <Field icon={Fuel} label="Rate per km">
              <Input name="ratePerKm" type="number" min="0" step="0.01" defaultValue={defaults.ratePerKm} placeholder="0.00" />
            </Field>
            <Field icon={Fuel} label="Total km">
              <Input name="totalKm" type="number" min="0" step="0.01" defaultValue={defaults.totalKm} placeholder="Kilometres" />
            </Field>
            <Field icon={Banknote} label="FASTag charges">
              <Input name="fastagCharges" type="number" min="0" step="0.01" defaultValue={defaults.fastagCharges} placeholder="FASTag" />
            </Field>
            <Field icon={Banknote} label="State taxes">
              <Input name="stateTaxes" type="number" min="0" step="0.01" defaultValue={defaults.stateTaxes} placeholder="State tax" />
            </Field>
            <Field icon={Banknote} label="Hotel charges">
              <Input name="hotelCharges" type="number" min="0" step="0.01" defaultValue={defaults.hotelCharges} placeholder="Optional hotel charges" />
            </Field>
            <Field icon={Banknote} label="Other charges">
              <Input name="otherCharges" type="number" min="0" step="0.01" defaultValue={defaults.otherCharges} placeholder="Dinner, breakfast, lunch, etc." />
            </Field>
          </div>
          <div className="mt-4 space-y-3">
            {rows.map((row, index) => <div key={row.id} className="grid gap-2 md:grid-cols-[1fr_160px_auto]">
              <Input name="extraChargeLabel" defaultValue={row.label} placeholder={`Extra charge ${index + 1}`} />
              <Input name="extraChargeAmount" type="number" min="0" step="0.01" defaultValue={row.amount} placeholder="Amount" />
              <Button type="button" variant="outline" onClick={() => setRows((current) => current.filter((item) => item.id !== row.id))} disabled={rows.length === 1}><Trash2 className="h-4 w-4" /></Button>
            </div>)}
          </div>
          <div className="mt-4 rounded-lg bg-muted p-3 text-sm">
            Estimated total after save: <span className="font-semibold">₹{money(total)}</span>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <Field icon={Landmark} label="Bank name">
            <Input name="bankName" defaultValue={defaults.bankName} placeholder="Agency bank name" />
          </Field>
          <Field icon={Landmark} label="Account number">
            <Input name="bankAccountNumber" defaultValue={defaults.bankAccountNumber} placeholder="Account number" />
          </Field>
          <Field icon={Landmark} label="IFSC code">
            <Input name="bankIfscCode" defaultValue={defaults.bankIfscCode} placeholder="IFSC code" />
          </Field>
          <Field icon={Landmark} label="Branch location">
            <Input name="bankBranchLocation" defaultValue={defaults.bankBranchLocation} placeholder="Branch location" />
          </Field>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <Field icon={FileSignature} label="Signature / seal upload">
            <Input type="file" name="signatureImage" accept="image/png,image/jpeg,image/webp" />
            <input type="hidden" name="existingSignatureImageUrl" value={defaults.signatureImageUrl} />
            {defaults.signatureImageUrl ? <p className="mt-1 text-xs text-muted-foreground">Existing file will stay if you do not upload a new one.</p> : null}
          </Field>
          <div className="rounded-xl border p-4 text-sm">
            <p className="font-semibold">Agency snapshot</p>
            <p className="mt-2 text-muted-foreground">{agency?.name ?? "Agency profile not loaded."}</p>
            {agency?.businessEmail ? <p>{agency.businessEmail}</p> : null}
            {agency?.businessPhone ? <p>{agency.businessPhone}</p> : null}
            {agency?.websiteUrl ? <p>{agency.websiteUrl}</p> : null}
            {agency?.whatsappNumber ? <p>WhatsApp: {agency.whatsappNumber}</p> : null}
            {agency?.gstNumber ? <p>GST: {agency.gstNumber}</p> : null}
          </div>
        </div>

        <Field icon={ReceiptText} label="Terms and conditions">
          <Textarea name="termsAndConditions" rows={6} defaultValue={defaults.termsAndConditions} placeholder="Add billing and payment terms." />
        </Field>

        <div className="flex flex-wrap items-center gap-3">
          <Button disabled={pending}>{pending ? "Saving..." : "Save Billing"}</Button>
          <p className="text-sm text-muted-foreground">The total is calculated from kilometre rate plus all optional charges.</p>
        </div>
      </form>
    </CardContent>
  </Card>;
}

function Field({ label, icon: Icon, children }: { label: string; icon: ComponentType<{ className?: string }>; children: ReactNode }) {
  return <div><Label className="flex items-center gap-2"><Icon className="h-4 w-4 text-muted-foreground" />{label}</Label><div className="mt-2">{children}</div></div>;
}
