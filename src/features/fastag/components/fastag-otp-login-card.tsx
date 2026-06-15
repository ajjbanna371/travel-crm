"use client";

import { KeyRound, ShieldCheck } from "lucide-react";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { requestFastagOtpAction, verifyFastagOtpAction } from "../fastag.actions";

type VehicleOption = { id: string; name: string; number: string };

export function FastagOtpLoginCard({ vehicles, apiConfigured }: { vehicles: VehicleOption[]; apiConfigured: boolean }) {
  const [pending, startTransition] = useTransition();
  const [vehicleNumber, setVehicleNumber] = useState("");
  const [requestId, setRequestId] = useState("");
  const [maskedMobile, setMaskedMobile] = useState<string | null>(null);

  function requestOtp() {
    startTransition(async () => {
      const formData = new FormData();
      formData.set("vehicleNumber", vehicleNumber);
      const result = await requestFastagOtpAction(formData);
      if (!result.success || !result.data) {
        toast.error(result.error ?? "Could not send OTP.");
        return;
      }
      setRequestId(result.data.requestId);
      setMaskedMobile(result.data.maskedMobile ?? null);
      toast.success(result.message ?? "OTP sent.");
    });
  }

  function verifyOtp(formData: FormData) {
    formData.set("vehicleNumber", vehicleNumber);
    formData.set("requestId", requestId);
    startTransition(async () => {
      const result = await verifyFastagOtpAction(formData);
      if (!result.success) {
        toast.error(result.error ?? "Could not verify OTP.");
        return;
      }
      toast.success(result.message ?? "FASTag payments imported.");
      setRequestId("");
      setMaskedMobile(null);
    });
  }

  return (
    <Card className="rounded-xl">
      <CardHeader>
        <CardTitle className="text-base">Login to FASTag by vehicle number</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {!apiConfigured ? <div className="rounded-lg border border-dashed p-3 text-sm text-muted-foreground">FASTag OTP API is not configured. Add the official provider URL in HIGHWAY_FASTAG_API_BASE_URL to enable OTP login.</div> : null}
        <div className="grid gap-3 md:grid-cols-[1fr_auto]">
          <div>
            <Label>Vehicle number</Label>
            <Input value={vehicleNumber} onChange={(event) => setVehicleNumber(event.target.value.toUpperCase())} list="fastag-otp-vehicle-numbers" placeholder="DL01AB1234" className="mt-2 uppercase" />
            <datalist id="fastag-otp-vehicle-numbers">{vehicles.map((vehicle) => <option key={vehicle.id} value={vehicle.number}>{vehicle.name}</option>)}</datalist>
          </div>
          <div className="flex items-end">
            <Button type="button" className="w-full" disabled={!apiConfigured || pending || vehicleNumber.trim().length < 3} onClick={requestOtp}>
              <KeyRound className="h-4 w-4" /> Send OTP
            </Button>
          </div>
        </div>
        {requestId ? (
          <form action={verifyOtp} className="grid gap-3 md:grid-cols-[1fr_1fr_1fr_auto]">
            <div>
              <Label>OTP{maskedMobile ? ` sent to ${maskedMobile}` : ""}</Label>
              <Input name="otp" required placeholder="Enter OTP" className="mt-2" />
            </div>
            <div>
              <Label>Import from</Label>
              <Input name="from" type="date" className="mt-2" />
            </div>
            <div>
              <Label>Import to</Label>
              <Input name="to" type="date" className="mt-2" />
            </div>
            <div className="flex items-end">
              <Button className="w-full" disabled={pending}>
                <ShieldCheck className="h-4 w-4" /> Verify & Import
              </Button>
            </div>
          </form>
        ) : null}
      </CardContent>
    </Card>
  );
}
