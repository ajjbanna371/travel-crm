import Link from "next/link";
import { CheckCircle2, Clock3, Headphones, MailCheck, PlaneTakeoff, ShieldCheck, Sparkles } from "lucide-react";
import { agencyBlockedMessages } from "@/lib/agency-status";
import { getCurrentUser } from "@/lib/current-user";
import { logoutAction } from "@/features/auth/auth.actions";
import { Button, buttonVariants } from "@/components/ui/button";

export default async function AgencyPendingApprovalPage() {
  const user = await getCurrentUser();
  const status = user?.agency?.status ?? "PENDING";
  const isPending = status === "PENDING";
  const isRejected = status === "REJECTED";
  const isActive = status === "ACTIVE";
  const message =
    isPending
      ? "We received your agency registration. Our platform team will review your details and connect with you soon."
      : isRejected
        ? "Your agency registration needs attention. Please contact platform support for details."
        : isActive
          ? "Your agency is active. You can now open your workspace."
          : agencyBlockedMessages[status as keyof typeof agencyBlockedMessages] ?? "Your agency is not active.";

  return (
    <main className="min-h-screen bg-[linear-gradient(135deg,_#F8FAFC_0%,_#F1F5F9_48%,_#ECFDF5_100%)] px-4 py-8 sm:px-6 lg:py-10">
      <section className="mx-auto grid max-w-6xl overflow-hidden rounded-[8px] border border-white/80 bg-white/95 shadow-[0_24px_80px_rgba(15,23,42,0.16)] lg:grid-cols-[1.02fr_0.98fr]">
        <div className="relative min-h-[420px] overflow-hidden lg:min-h-[720px]">
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(2,6,23,0.10),rgba(2,6,23,0.84)),url('https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?q=80&w=1500&auto=format&fit=crop')] bg-cover bg-center" />
          <div className="relative flex h-full flex-col justify-between p-6 text-white sm:p-8">
            <div className="flex items-center justify-between">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/12 px-3 py-1.5 text-sm backdrop-blur">
                <span className={`h-2 w-2 rounded-full ${isRejected ? "bg-red-300" : isActive ? "bg-emerald-300" : "bg-amber-300"}`} />
                Agency status
              </div>
              <div className="grid h-10 w-10 place-items-center rounded-[8px] border border-white/20 bg-white/12 backdrop-blur">
                <Sparkles className="h-5 w-5" aria-hidden="true" />
              </div>
            </div>

            <div className="max-w-xl">
              <p className="text-sm font-medium text-emerald-100">TravelCRM onboarding</p>
              <h1 className="mt-4 font-heading text-4xl font-semibold leading-tight sm:text-5xl">
                {isActive ? "Your workspace is ready." : isRejected ? "We need one more check." : "Thanks for registering. We will connect with you soon."}
              </h1>
              <p className="mt-5 max-w-lg text-base leading-7 text-white/82">{message}</p>
              <div className="mt-8 grid gap-3 sm:grid-cols-3">
                <StatusMetric icon={MailCheck} label="Request" value="Received" />
                <StatusMetric icon={ShieldCheck} label="Review" value={isActive ? "Complete" : isRejected ? "Action needed" : "In progress"} />
                <StatusMetric icon={PlaneTakeoff} label="Workspace" value={isActive ? "Ready" : "Queued"} />
              </div>
            </div>

            <div className="border-t border-white/20 pt-5 text-sm text-white/82">
              Our team verifies agency ownership and activates approved workspaces securely.
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-center bg-[linear-gradient(180deg,#FFFFFF_0%,#F8FAFC_100%)] p-6 sm:p-10 lg:p-12">
          <div className="mb-8 flex items-center gap-3">
            <div className="grid h-12 w-12 place-items-center rounded-[8px] bg-slate-950 text-white shadow-lg shadow-slate-950/15">
              {isActive ? <CheckCircle2 className="h-5 w-5" aria-hidden="true" /> : <Clock3 className="h-5 w-5" aria-hidden="true" />}
            </div>
            <div>
              <p className="font-heading text-lg font-semibold">{user?.agency?.name ?? "Agency registration"}</p>
              <p className="text-sm text-muted-foreground">Status: {status}</p>
            </div>
          </div>

          <div className="rounded-[8px] border bg-white p-5">
            <p className="text-sm font-medium text-muted-foreground">Current update</p>
            <h2 className="mt-2 font-heading text-2xl font-semibold">
              {isActive ? "Access enabled" : isRejected ? "Support follow-up required" : "Application under review"}
            </h2>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">{message}</p>
          </div>

          <div className="mt-5 grid gap-3">
            <TimelineStep active done title="Registration submitted" text="Your agency details and owner account were captured securely." />
            <TimelineStep active={isPending || isActive || isRejected} done={isActive} title="Super Admin review" text={isPending ? "We are checking your agency profile and approval readiness." : isActive ? "Your agency review has been completed." : "The review found something that needs clarification."} />
            <TimelineStep active={isActive} done={isActive} title="Workspace activation" text={isActive ? "Your CRM workspace is ready to use." : "Access starts after approval is completed."} />
          </div>

          <div className="mt-6 rounded-[8px] border border-emerald-200 bg-emerald-50 p-4">
            <div className="flex gap-3">
              <Headphones className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />
              <div>
                <p className="font-medium text-emerald-950">We will connect with you soon</p>
                <p className="mt-1 text-sm leading-6 text-emerald-900">Keep your registered email and phone available. Approval updates will be shared after the platform review.</p>
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            {isActive ? <Link className={buttonVariants({ className: "h-11 rounded-[8px] bg-slate-950 hover:bg-slate-800" })} href="/agency/dashboard">Go to dashboard</Link> : null}
            <form action={logoutAction}>
              <Button type="submit" variant="outline" className="h-11 rounded-[8px]">
                Logout
              </Button>
            </form>
            {!user ? <Link className={buttonVariants({ variant: "outline", className: "h-11 rounded-[8px]" })} href="/login">Login</Link> : null}
          </div>
        </div>
      </section>
    </main>
  );
}

function StatusMetric({ icon: Icon, label, value }: { icon: typeof MailCheck; label: string; value: string }) {
  return (
    <div className="rounded-[8px] border border-white/20 bg-white/12 p-3 backdrop-blur">
      <Icon className="h-4 w-4 text-emerald-200" aria-hidden="true" />
      <p className="mt-3 text-xs text-white/68">{label}</p>
      <p className="mt-1 text-sm font-semibold">{value}</p>
    </div>
  );
}

function TimelineStep({ title, text, active, done }: { title: string; text: string; active?: boolean; done?: boolean }) {
  return (
    <div className={`flex gap-3 rounded-[8px] border bg-white p-4 ${active ? "border-slate-200" : "opacity-65"}`}>
      <div className={`mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-[8px] ${done ? "bg-emerald-600 text-white" : active ? "bg-slate-950 text-white" : "bg-muted text-muted-foreground"}`}>
        {done ? <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> : <Clock3 className="h-4 w-4" aria-hidden="true" />}
      </div>
      <div>
        <p className="font-medium">{title}</p>
        <p className="mt-1 text-sm leading-6 text-muted-foreground">{text}</p>
      </div>
    </div>
  );
}
