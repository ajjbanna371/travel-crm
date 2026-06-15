import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AgencyUnauthorizedPage() {
  return (
    <main className="grid min-h-[70vh] place-items-center p-4">
      <section className="w-full max-w-md rounded-xl border bg-card p-6 text-center shadow-card">
        <div className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-red-50 text-red-600 dark:bg-red-500/15">
          <ShieldAlert className="h-6 w-6" />
        </div>
        <h1 className="mt-5 font-heading text-2xl font-semibold">Access denied</h1>
        <p className="mt-3 text-sm text-muted-foreground">You do not have permission to view this page.</p>
        <Link href="/agency/dashboard">
          <Button className="mt-6">Go to dashboard</Button>
        </Link>
      </section>
    </main>
  );
}
