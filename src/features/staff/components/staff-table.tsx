"use client";
import Link from "next/link";
import { ColumnDef } from "@tanstack/react-table";
import { Edit, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/tables/data-table";
import { StaffDeleteDialog } from "./staff-delete-dialog";
import { StaffStatusBadge } from "./staff-status-badge";
type Row = { id: string; name: string; email: string; mobile: string | null; roleName: string | null; department: string | null; assignedBranch: string | null; isActive: boolean; createdAt: Date };
const columns: ColumnDef<Row>[] = [{ accessorKey: "name", header: "Name", cell: ({ row }) => <div><p className="font-medium">{row.original.name}</p><p className="text-xs text-muted-foreground">{row.original.email}</p></div> }, { accessorKey: "mobile", header: "Mobile" }, { accessorKey: "roleName", header: "Role", cell: ({ row }) => row.original.roleName || "-" }, { accessorKey: "department", header: "Department" }, { accessorKey: "assignedBranch", header: "Branch" }, { accessorKey: "isActive", header: "Status", cell: ({ row }) => <StaffStatusBadge active={row.original.isActive} /> }, { accessorKey: "createdAt", header: "Created", cell: ({ row }) => row.original.createdAt.toLocaleDateString("en-IN") }, { id: "actions", header: "Actions", cell: ({ row }) => <div className="flex gap-2"><Link href={`/agency/staff/${row.original.id}`}><Button size="sm" variant="outline"><Eye className="h-4 w-4" /> View</Button></Link><Link href={`/agency/staff/${row.original.id}/edit`}><Button size="sm" variant="outline"><Edit className="h-4 w-4" /> Edit</Button></Link><StaffDeleteDialog staffId={row.original.id} /></div> }];
export function StaffTable({ staff }: { staff: Row[] }) { return <DataTable columns={columns} data={staff} searchPlaceholder="Filter staff..." />; }
