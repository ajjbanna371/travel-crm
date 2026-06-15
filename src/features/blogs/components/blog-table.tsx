"use client";

import Image from "next/image";
import Link from "next/link";
import { ColumnDef } from "@tanstack/react-table";
import { Edit, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/tables/data-table";
import { BlogDeleteButton } from "./blog-delete-button";
import type { Blog } from "../blogs.types";

const columns: ColumnDef<Blog>[] = [
  {
    accessorKey: "title",
    header: "Blog",
    cell: ({ row }) => (
      <div className="flex items-center gap-3">
        <div className="relative h-12 w-16 shrink-0 overflow-hidden rounded-md bg-muted">{row.original.bannerImageUrl ? <Image src={row.original.bannerImageUrl} alt={row.original.title} fill className="object-cover" /> : null}</div>
        <div>
          <p className="font-medium">{row.original.title}</p>
          <p className="text-xs text-muted-foreground">/{row.original.slug}</p>
          {row.original.category ? <p className="mt-1 text-xs text-muted-foreground">{row.original.category}</p> : null}
        </div>
      </div>
    )
  },
  { accessorKey: "category", header: "Category", cell: ({ row }) => row.original.category || "-" },
  { accessorKey: "createdAt", header: "Created", cell: ({ row }) => row.original.createdAt.toLocaleDateString("en-IN") },
  { accessorKey: "updatedAt", header: "Updated", cell: ({ row }) => row.original.updatedAt.toLocaleDateString("en-IN") },
  {
    id: "actions",
    header: "Actions",
    cell: ({ row }) => <div className="flex flex-wrap gap-2"><Link href={`/agency/blogs/${row.original.id}`}><Button size="sm" variant="outline"><Eye className="h-4 w-4" /> View</Button></Link><Link href={`/agency/blogs/${row.original.id}/edit`}><Button size="sm" variant="outline"><Edit className="h-4 w-4" /> Edit</Button></Link><BlogDeleteButton blogId={row.original.id} /></div>
  }
];

export function BlogTable({ blogs }: { blogs: Blog[] }) {
  return <DataTable columns={columns} data={blogs} searchPlaceholder="Filter visible blogs..." />;
}
