"use client";

import { useActionState } from "react";
import {
  BadgeCheck,
  Building2,
  CalendarCheck2,
  CheckCircle2,
  Loader2,
  LockKeyhole,
  Mail,
  Phone,
  Send,
  ShieldCheck,
  Sparkles,
  UserRound
} from "lucide-react";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { registerAgencyAction, type AgencyRegistrationState } from "@/features/agency-registration/agency-registration.actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const initialState: AgencyRegistrationState = { success: false };

export function AgencyRegistrationForm() {
  const [state, action, pending] = useActionState(registerAgencyAction, initialState);

  return (
    <Card className="mx-auto grid max-w-6xl overflow-hidden rounded-[8px] border-white/80 bg-white/95 shadow-[0_24px_80px_rgba(15,23,42,0.16)] lg:grid-cols-[0.92fr_1.08fr]">
      <div className="relative min-h-[360px] overflow-hidden lg:min-h-[720px]">
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(2,6,23,0.08),rgba(2,6,23,0.82)),url('https://images.unsplash.com/photo-1488646953014-85cb44e25828?q=80&w=1500&auto=format&fit=crop')] bg-cover bg-center" />
        <div className="relative flex h-full flex-col justify-between p-6 text-white sm:p-8">
          <div className="flex items-center justify-between">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/12 px-3 py-1.5 text-sm backdrop-blur">
              <span className="h-2 w-2 rounded-full bg-emerald-300" />
              Agency onboarding
            </div>
            <div className="grid h-10 w-10 place-items-center rounded-[8px] border border-white/20 bg-white/12 backdrop-blur">
              <Sparkles className="h-5 w-5" aria-hidden="true" />
            </div>
          </div>

          <div className="max-w-lg">
            <p className="text-sm font-medium text-emerald-100">TravelCRM partner access</p>
            <h1 className="mt-4 font-heading text-4xl font-semibold leading-tight sm:text-5xl">Start managing trips with a workspace built for travel teams.</h1>
            <div className="mt-8 grid gap-3 sm:grid-cols-3">
              <IntroStat icon={CalendarCheck2} label="Bookings" value="Organized" />
              <IntroStat icon={ShieldCheck} label="Approval" value="Reviewed" />
              <IntroStat icon={BadgeCheck} label="Access" value="Secured" />
            </div>
          </div>

          <div className="grid gap-3 border-t border-white/20 pt-5 text-sm text-white/84 sm:grid-cols-3">
            <ProcessStep value="1" label="Submit details" />
            <ProcessStep value="2" label="Admin review" />
            <ProcessStep value="3" label="Dashboard access" />
          </div>
        </div>
      </div>

      <div className="bg-[linear-gradient(180deg,#FFFFFF_0%,#F8FAFC_100%)] p-6 sm:p-10 lg:p-12">
        <CardHeader className="px-0 pt-0">
          <div className="mb-6 flex items-center gap-3">
            <div className="grid h-12 w-12 place-items-center rounded-[8px] bg-slate-950 text-white shadow-lg shadow-slate-950/15">
              <Building2 className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="font-heading text-lg font-semibold">Register your agency</p>
              <p className="text-sm text-muted-foreground">Create the owner account for approval.</p>
            </div>
          </div>
          <CardTitle className="text-3xl">Agency registration</CardTitle>
          <CardDescription className="max-w-xl text-base leading-6">Your agency will be reviewed by Super Admin before dashboard access is enabled.</CardDescription>
        </CardHeader>
        <CardContent className="px-0 pb-0">
          <form action={action} className="grid gap-5 md:grid-cols-2">
            {state.error ? <div className="rounded-[8px] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 md:col-span-2">{state.error}</div> : null}
            <Field name="agencyName" label="Agency name" icon={Building2} placeholder="Horizon Trips Pvt. Ltd." />
            <Field name="ownerName" label="Owner name" icon={UserRound} placeholder="Aarav Sharma" />
            <Field name="ownerEmail" label="Owner email" type="email" icon={Mail} placeholder="owner@example.com" />
            <Field name="ownerMobile" label="Owner mobile" icon={Phone} placeholder="+91 98765 43210" />
            <Field name="password" label="Password" type="password" icon={LockKeyhole} placeholder="Minimum 8 characters" />
            <Field name="confirmPassword" label="Confirm password" type="password" icon={ShieldCheck} placeholder="Re-enter password" />
            <div className="md:col-span-2">
              <Button type="submit" disabled={pending} className="h-12 w-full rounded-[8px] bg-slate-950 hover:bg-slate-800">
                {pending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Send className="h-4 w-4" aria-hidden="true" />}
                {pending ? "Submitting..." : "Submit registration"}
              </Button>
            </div>
          </form>

          <div className="mt-6 rounded-[8px] border bg-white p-4">
            <div className="flex gap-3">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" aria-hidden="true" />
              <div>
                <p className="font-medium">Already approved?</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  <Link href="/login" className="font-medium text-primary">
                    Sign in to your workspace
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </div>
    </Card>
  );
}

function Field({
  name,
  label,
  icon: Icon,
  type = "text",
  defaultValue,
  placeholder
}: {
  name: string;
  label: string;
  icon: LucideIcon;
  type?: string;
  defaultValue?: string;
  placeholder?: string;
}) {
  return (
    <div>
      <Label htmlFor={name}>{label}</Label>
      <div className="relative mt-2">
        <Icon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
        <Input id={name} name={name} type={type} defaultValue={defaultValue} placeholder={placeholder} className="h-12 rounded-[8px] bg-white pl-10" />
      </div>
    </div>
  );
}

function IntroStat({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: string }) {
  return (
    <div className="rounded-[8px] border border-white/20 bg-white/12 p-3 backdrop-blur">
      <Icon className="h-4 w-4 text-emerald-200" aria-hidden="true" />
      <p className="mt-3 text-xs text-white/68">{label}</p>
      <p className="mt-1 text-sm font-semibold">{value}</p>
    </div>
  );
}

function ProcessStep({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-[8px] bg-white/14 text-xs font-semibold">{value}</span>
      <span>{label}</span>
    </div>
  );
}
