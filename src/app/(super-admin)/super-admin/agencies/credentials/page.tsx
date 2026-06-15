import Link from "next/link";
import { Building2, CheckCircle2, Eye, KeyRound, Mail, ShieldAlert, UserRound, XCircle } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { requireSuperAdmin } from "@/lib/current-user";
import { listAgencyLoginCredentials } from "@/features/super-admin/super-admin.service";

export default async function AgencyCredentialsPage() {
  await requireSuperAdmin();
  const credentials = await listAgencyLoginCredentials();

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Agencies" title="Agency Login Credentials" description="Review agency admin login access, registered email addresses, and default credential status." />

      <div className="grid gap-4 md:grid-cols-3">
        <SummaryCard icon={Building2} label="Total agencies" value={credentials.length} />
        <SummaryCard icon={CheckCircle2} label="Can log in" value={credentials.filter((item) => item.canLogin).length} />
        <SummaryCard icon={ShieldAlert} label="Access blocked" value={credentials.filter((item) => !item.canLogin).length} />
      </div>

      <Card className="rounded-lg">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[960px] text-sm">
              <thead className="border-b bg-muted/40 text-xs uppercase tracking-[0.12em] text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold">Agency</th>
                  <th className="px-4 py-3 text-left font-semibold">Admin</th>
                  <th className="px-4 py-3 text-left font-semibold">Login Email</th>
                  <th className="px-4 py-3 text-left font-semibold">Password</th>
                  <th className="px-4 py-3 text-left font-semibold">Access</th>
                  <th className="px-4 py-3 text-left font-semibold">Created</th>
                  <th className="px-4 py-3 text-right font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {credentials.length ? (
                  credentials.map((item) => (
                    <tr key={item.agencyId} className="hover:bg-muted/30">
                      <td className="px-4 py-4">
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
                            <Building2 className="h-5 w-5" />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate font-medium">{item.agencyName}</p>
                            <p className="truncate text-xs text-muted-foreground">{item.agencySlug}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex min-w-0 items-center gap-2">
                          <UserRound className="h-4 w-4 shrink-0 text-muted-foreground" />
                          <div className="min-w-0">
                            <p className="truncate font-medium">{item.adminName || item.ownerName}</p>
                            <p className="truncate text-xs text-muted-foreground">{item.adminMobile || "No mobile"}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex min-w-0 items-center gap-2">
                          <Mail className="h-4 w-4 shrink-0 text-muted-foreground" />
                          <span className="truncate">{item.adminEmail || item.ownerEmail}</span>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-2">
                          <KeyRound className="h-4 w-4 shrink-0 text-muted-foreground" />
                          <span className="font-medium">{item.passwordHint}</span>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex flex-col gap-2">
                          <StatusBadge tone={item.canLogin ? "success" : "warning"}>
                            {item.canLogin ? <CheckCircle2 className="mr-1 h-3.5 w-3.5" /> : <XCircle className="mr-1 h-3.5 w-3.5" />}
                            {item.canLogin ? "Allowed" : "Blocked"}
                          </StatusBadge>
                          <span className="text-xs text-muted-foreground">
                            Agency {item.agencyStatus} · User {item.adminActive ? "active" : "inactive"}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-muted-foreground">{item.createdAt ? item.createdAt.toLocaleDateString("en-IN") : "-"}</td>
                      <td className="px-4 py-4 text-right">
                        <Button asChild variant="outline" size="sm">
                          <Link href={`/super-admin/agencies/${item.agencyId}`}>
                            <Eye className="h-4 w-4" />
                            View
                          </Link>
                        </Button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} className="px-4 py-12 text-center text-muted-foreground">
                      No agency credentials found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <div className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
        Owner-created passwords are stored securely and cannot be shown in plaintext. For manually created agencies, the default password is shown as Admin@123.
      </div>
    </div>
  );
}

function SummaryCard({ icon: Icon, label, value }: { icon: typeof Building2; label: string; value: number }) {
  return (
    <Card className="rounded-lg">
      <CardContent className="flex items-center gap-3 p-4">
        <div className="grid h-10 w-10 place-items-center rounded-lg bg-primary/10 text-primary">
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.12em] text-muted-foreground">{label}</p>
          <p className="text-2xl font-semibold">{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}
