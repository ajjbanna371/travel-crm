"use client";

import Link from "next/link";
import { ColumnDef } from "@tanstack/react-table";
import { Edit, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/tables/data-table";
import { QuotationDeleteDialog } from "./quotation-delete-dialog";
import { QuotationStatusBadge } from "./quotation-status-badge";

type Row = {
  id: string;
  quotationNumber: string;
  revisionNumber: number;
  status: string;
  leadName: string;
  leadPhone: string;
  destination: string | null;
  finalPrice: string;
  sentAt: Date | null;
  expiresAt: Date | null;
  createdAt: Date;
};

const columns: ColumnDef<Row>[] = [
  { accessorKey: "quotationNumber", header: "Quotation", cell: ({ row }) => <div><p className="font-medium">{row.original.quotationNumber}</p><p className="text-xs text-muted-foreground">Revision {row.original.revisionNumber}</p></div> },
  { accessorKey: "leadName", header: "Lead", cell: ({ row }) => <div><p className="font-medium">{row.original.leadName}</p><p className="text-xs text-muted-foreground">{row.original.leadPhone}</p></div> },
  { accessorKey: "destination", header: "Trip", cell: ({ row }) => row.original.destination || "-" },
  { accessorKey: "finalPrice", header: "Final Price", cell: ({ row }) => `Rs. ${Number(row.original.finalPrice).toLocaleString("en-IN")}` },
  { accessorKey: "status", header: "Status", cell: ({ row }) => <QuotationStatusBadge status={row.original.status} /> },
  { accessorKey: "expiresAt", header: "Expires", cell: ({ row }) => row.original.expiresAt?.toLocaleDateString("en-IN") || "-" },
  { id: "actions", header: "Actions", cell: ({ row }) => <div className="flex gap-2"><Link href={`/agency/quotations/${row.original.id}`}><Button size="sm" variant="outline"><Eye className="h-4 w-4" /> View</Button></Link><Link href={`/agency/quotations/${row.original.id}/edit`}><Button size="sm" variant="outline"><Edit className="h-4 w-4" /> Edit</Button></Link><QuotationDeleteDialog quotationId={row.original.id} /></div> }
];

export function QuotationTable({ quotations }: { quotations: Row[] }) {
  return <DataTable columns={columns} data={quotations} searchPlaceholder="Filter visible quotations..." />;
}
