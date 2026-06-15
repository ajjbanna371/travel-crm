import { AlertTriangle, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { AgencyStatus } from "@/lib/agency-status";

type AgencyBlockedStateProps = {
  status: AgencyStatus;
  message: string;
  supportEmail?: string;
};

export function AgencyBlockedState({ status, message, supportEmail = "support@travelcrm.com" }: AgencyBlockedStateProps) {
  return (
    <main className="grid min-h-screen place-items-center bg-background p-4">
      <section className="w-full max-w-lg rounded-xl border bg-card p-6 text-center shadow-card">
        <div className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-500/15">
          <AlertTriangle className="h-6 w-6" />
        </div>
        <p className="mt-5 text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">{status}</p>
        <h1 className="mt-2 font-heading text-2xl font-semibold">Agency access blocked</h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">{message}</p>
        <Button variant="outline" className="mt-6">
          <Mail className="h-4 w-4" />
          {supportEmail}
        </Button>
      </section>
    </main>
  );
}
