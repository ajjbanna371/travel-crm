"use client";

import Image from "next/image";
import Link from "next/link";
import { ColumnDef } from "@tanstack/react-table";
import { Edit, Eye, FileText, Images, IndianRupee, ListTree, ScanSearch } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/tables/data-table";
import { PackageCategoryBadge } from "./package-category-badge";
import { PackageDeleteDialog } from "./package-delete-dialog";
import { PackagePdfDownloadButton } from "./package-pdf-download-button";
import { PackagePublishDialog } from "./package-publish-dialog";
import { PackageStatusBadge } from "./package-status-badge";
import type { PackageListRow } from "../packages.types";

const columns: ColumnDef<PackageListRow>[] = [
  {
    accessorKey: "title",
    header: "Package",
    cell: ({ row }) => <div className="flex items-center gap-3"><div className="relative h-12 w-16 shrink-0 overflow-hidden rounded-md bg-muted">{row.original.bannerImageUrl ? <Image src={row.original.bannerImageUrl} alt={row.original.title} fill className="object-cover" /> : null}</div><div><p className="font-medium">{row.original.title}</p><p className="text-xs text-muted-foreground">/{row.original.slug}</p></div></div>
  },
  { accessorKey: "destination", header: "Destination" },
  { accessorKey: "category", header: "Category", cell: ({ row }) => <PackageCategoryBadge category={row.original.category} /> },
  { accessorKey: "duration", header: "Duration", cell: ({ row }) => `${row.original.duration} · ${row.original.days}D/${row.original.nights}N` },
  { accessorKey: "finalPrice", header: "Price", cell: ({ row }) => `₹${Number(row.original.finalPrice ?? 0).toLocaleString("en-IN")}` },
  { accessorKey: "discount", header: "Discount", cell: ({ row }) => row.original.discount ? `₹${Number(row.original.discount).toLocaleString("en-IN")}` : "-" },
  { accessorKey: "status", header: "Status", cell: ({ row }) => <PackageStatusBadge status={row.original.status} /> },
  { accessorKey: "isFeatured", header: "Featured", cell: ({ row }) => row.original.isFeatured ? "Yes" : "No" },
  { accessorKey: "bookingsCount", header: "Bookings" },
  { accessorKey: "createdAt", header: "Created", cell: ({ row }) => row.original.createdAt.toLocaleDateString("en-IN") },
  {
    id: "actions",
    header: "Actions",
    cell: ({ row }) => <div className="flex flex-wrap gap-2"><Link href={`/agency/packages/${row.original.id}`}><Button size="sm" variant="outline"><Eye className="h-4 w-4" /> View</Button></Link><Link href={`/agency/packages/${row.original.id}/edit`}><Button size="sm" variant="outline"><Edit className="h-4 w-4" /> Edit</Button></Link><Link href={`/agency/packages/${row.original.id}/builder`}><Button size="sm" variant="outline"><ListTree className="h-4 w-4" /> Builder</Button></Link><Link href={`/agency/packages/${row.original.id}/pricing`}><Button size="sm" variant="outline"><IndianRupee className="h-4 w-4" /> Pricing</Button></Link><Link href={`/agency/packages/${row.original.id}/pdf`}><Button size="sm" variant="outline"><FileText className="h-4 w-4" /> PDF</Button></Link><Link href={`/agency/packages/${row.original.id}/preview`}><Button size="sm" variant="outline"><ScanSearch className="h-4 w-4" /> Preview</Button></Link><PackagePdfDownloadButton packageId={row.original.id} size="sm" /><Link href={`/agency/packages/${row.original.id}#gallery`}><Button size="sm" variant="outline"><Images className="h-4 w-4" /> Gallery</Button></Link><PackagePublishDialog packageId={row.original.id} status={row.original.status} /><PackageDeleteDialog packageId={row.original.id} /></div>
  }
];

export function PackageTable({ packages: rows }: { packages: PackageListRow[] }) {
  return <DataTable columns={columns} data={rows} searchPlaceholder="Filter visible package rows..." />;
}
