"use client";

import Link from "next/link";
import { ColumnDef } from "@tanstack/react-table";
import { CheckCircle, Eye, Pencil, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/tables/data-table";
import type { CustomizationListRow } from "../customizations.types";
import { CustomizationStatusBadge } from "./customization-status-badge";
import { CustomizationTypeBadge } from "./customization-type-badge";
import { CustomizationWhatsappButton } from "./customization-whatsapp-button";

const columns: ColumnDef<CustomizationListRow>[] = [
  { accessorKey: "customerName", header: "Customer", cell: ({ row }) => <div><p className="font-medium">{row.original.customerName}</p><p className="text-xs text-muted-foreground">{row.original.customerMobile}</p></div> },
  { accessorKey: "bookingNumber", header: "Booking", cell: ({ row }) => <Link className="font-medium text-primary hover:underline" href={`/agency/bookings/${row.original.bookingId}`}>{row.original.bookingNumber}</Link> },
  { accessorKey: "packageTitle", header: "Package", cell: ({ row }) => row.original.packageTitle || "Custom package" },
  { accessorKey: "requestType", header: "Request types", cell: ({ row }) => <div className="flex max-w-72 flex-wrap gap-1">{row.original.requestType.split(",").map((type) => <CustomizationTypeBadge key={type} type={type} />)}</div> },
  { accessorKey: "priceChange", header: "Price change", cell: ({ row }) => row.original.priceChange ? `₹${Number(row.original.priceChange).toLocaleString("en-IN")}` : "-" },
  { accessorKey: "status", header: "Status", cell: ({ row }) => <CustomizationStatusBadge status={row.original.status} /> },
  { accessorKey: "travelDate", header: "Travel date", cell: ({ row }) => row.original.travelDate.toLocaleDateString("en-IN") },
  { accessorKey: "createdAt", header: "Created", cell: ({ row }) => row.original.createdAt.toLocaleDateString("en-IN") },
  { id: "actions", header: "Actions", cell: ({ row }) => <div className="flex flex-wrap gap-2"><Link href={`/agency/customizations/${row.original.id}`}><Button size="sm" variant="outline"><Eye className="h-4 w-4" /> View</Button></Link><Link href={`/agency/customizations/${row.original.id}#review`}><Button size="sm" variant="outline"><CheckCircle className="h-4 w-4" /> Approve</Button></Link><Link href={`/agency/customizations/${row.original.id}#review`}><Button size="sm" variant="outline"><XCircle className="h-4 w-4" /> Reject</Button></Link><Link href={`/agency/customizations/${row.original.id}#review`}><Button size="sm" variant="outline"><Pencil className="h-4 w-4" /> Modify</Button></Link><CustomizationWhatsappButton customizationId={row.original.id} /></div> }
];

export function CustomizationTable({ rows }: { rows: CustomizationListRow[] }) {
  return <DataTable columns={columns} data={rows} searchPlaceholder="Filter visible customizations..." />;
}
