"use client";

import Link from "next/link";
import { ColumnDef } from "@tanstack/react-table";
import { Edit, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/tables/data-table";

export type ProformaInvoiceRow = {
  id: string;
  companyName: string;
  tripId: string;
  customerName: string | null;
  customerMobile: string | null;
  leadName: string | null;
  leadMobile: string | null;
  totalAmount: string;
  status: string;
  sentVia: string | null;
  sentAt: Date | null;
  createdAt: Date;
};

const columns: ColumnDef<ProformaInvoiceRow>[] = [
  { accessorKey: "tripId", header: "Trip ID", cell: ({ row }) => <div><p className="font-medium">{row.original.tripId}</p><p className="text-xs text-muted-foreground">{row.original.companyName}</p></div> },
  { accessorKey: "customerName", header: "Billing Party", cell: ({ row }) => <div><p>{row.original.customerName ?? row.original.leadName ?? "Customer / Lead"}</p><p className="text-xs text-muted-foreground">{row.original.customerMobile ?? row.original.leadMobile ?? "-"}</p></div> },
  { accessorKey: "totalAmount", header: "Amount", cell: ({ row }) => `₹${Number(row.original.totalAmount).toLocaleString("en-IN")}` },
  { accessorKey: "status", header: "Status" },
  { accessorKey: "sentVia", header: "Sent Via", cell: ({ row }) => row.original.sentVia || "-" },
  { accessorKey: "createdAt", header: "Created", cell: ({ row }) => row.original.createdAt.toLocaleDateString("en-IN") },
  {
    id: "actions",
    header: () => <span className="sr-only">Actions</span>,
    cell: ({ row }) => (
      <div className="flex justify-end gap-1">
        <Button asChild size="icon" variant="outline" className="h-8 w-8" title="View proforma"><Link href={`/agency/proforma-invoices/${row.original.id}`}><Eye className="h-4 w-4" /></Link></Button>
        <Button asChild size="icon" variant="outline" className="h-8 w-8" title="Edit proforma"><Link href={`/agency/proforma-invoices/${row.original.id}/edit`}><Edit className="h-4 w-4" /></Link></Button>
      </div>
    )
  }
];

export function ProformaInvoiceTable({ invoices }: { invoices: ProformaInvoiceRow[] }) {
  return <DataTable columns={columns} data={invoices} searchPlaceholder="Filter visible proforma invoices..." />;
}
