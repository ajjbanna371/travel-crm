import Link from "next/link";
import { FileText, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ProformaInvoice } from "../proforma-invoices.types";

export function CustomerProformaCard({ customerId, invoices }: { customerId: string; invoices: ProformaInvoice[] }) {
  return (
    <Card className="rounded-2xl">
      <CardHeader className="flex-row items-center justify-between p-4">
        <CardTitle className="text-base">Proforma Invoices</CardTitle>
        <Link href={`/agency/proforma-invoices/new?customerId=${customerId}`}><Button size="sm"><Plus className="h-4 w-4" /> Generate Proforma</Button></Link>
      </CardHeader>
      <CardContent className="p-4 pt-0">
        {invoices.length ? (
          <div className="divide-y rounded-lg border">
            {invoices.map((invoice) => (
              <Link key={invoice.id} href={`/agency/proforma-invoices/${invoice.id}`} className="flex items-center justify-between gap-3 p-3 text-sm hover:bg-muted/40">
                <div>
                  <p className="font-medium">{invoice.tripId}</p>
                  <p className="text-xs text-muted-foreground">{invoice.companyName} - {invoice.status}</p>
                </div>
                <p className="font-semibold">₹{Number(invoice.totalAmount).toLocaleString("en-IN")}</p>
              </Link>
            ))}
          </div>
        ) : (
          <div className="grid min-h-32 place-items-center rounded-lg border border-dashed text-center text-sm text-muted-foreground">
            <div><FileText className="mx-auto h-6 w-6" /><p className="mt-2">No proforma invoice yet.</p></div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
