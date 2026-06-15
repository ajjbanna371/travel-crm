"use client";

import Link from "next/link";
import { ColumnDef } from "@tanstack/react-table";
import { Edit, Eye, MessageCircle, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/tables/data-table";
import { formatCustomerEnumLabel } from "../customers.constants";
import { CustomerDeleteDialog } from "./customer-delete-dialog";
import { CustomerStatusBadge } from "./customer-status-badge";
import { CustomerTypeBadge } from "./customer-type-badge";

export type CustomerTableRow = {
  id: string;
  name: string;
  mobile: string;
  whatsapp: string | null;
  email: string | null;
  businessName: string | null;
  partnerType: string;
  preferredCommunication: string;
  preferredVehicleType: string | null;
  city: string | null;
  customerType: string;
  leadSource: string;
  status: string;
  bookingsCount: number;
  totalPaid: string;
  createdAt: Date;
};

const columns: ColumnDef<CustomerTableRow>[] = [
  { accessorKey: "name", header: "Customer", cell: ({ row }) => <div><p className="font-medium">{row.original.name}</p><p className="text-xs text-muted-foreground">{row.original.mobile} · {row.original.email || "No email"}</p></div> },
  { accessorKey: "businessName", header: "Business", cell: ({ row }) => <div><p className="font-medium">{row.original.businessName || "-"}</p><p className="text-xs text-muted-foreground">{formatCustomerEnumLabel(row.original.partnerType)}</p></div> },
  { accessorKey: "customerType", header: "Type", cell: ({ row }) => <CustomerTypeBadge type={row.original.customerType} /> },
  { accessorKey: "leadSource", header: "Source" },
  { accessorKey: "city", header: "City", cell: ({ row }) => row.original.city || "-" },
  { accessorKey: "status", header: "Status", cell: ({ row }) => <CustomerStatusBadge status={row.original.status} /> },
  { accessorKey: "bookingsCount", header: "Bookings" },
  { accessorKey: "totalPaid", header: "Total Paid", cell: ({ row }) => `₹${Number(row.original.totalPaid).toLocaleString("en-IN")}` },
  { accessorKey: "createdAt", header: "Created", cell: ({ row }) => row.original.createdAt.toLocaleDateString("en-IN") },
  {
    id: "actions",
    header: "Actions",
    cell: ({ row }) => <div className="flex flex-wrap gap-2"><Link href={`/agency/customers/${row.original.id}`}><Button size="sm" variant="outline"><Eye className="h-4 w-4" /> View</Button></Link><Link href={`/agency/customers/${row.original.id}/edit`}><Button size="sm" variant="outline"><Edit className="h-4 w-4" /> Edit</Button></Link><Link href={`/agency/customers/${row.original.id}#documents`}><Button size="sm" variant="outline"><Upload className="h-4 w-4" /> Upload</Button></Link><Button size="sm" variant="outline"><MessageCircle className="h-4 w-4" /> WhatsApp</Button><CustomerDeleteDialog customerId={row.original.id} /></div>
  }
];

export function CustomerTable({ customers }: { customers: CustomerTableRow[] }) {
  return <DataTable columns={columns} data={customers} searchPlaceholder="Filter visible customer rows..." />;
}
