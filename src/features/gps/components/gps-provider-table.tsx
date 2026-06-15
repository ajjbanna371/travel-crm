"use client";

import { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/tables/data-table";
import { GpsStatusBadge } from "./gps-status-badge";
import { GpsProviderDeactivateButton } from "./gps-sync-button";

type Row = { id: string; name: string; apiBaseUrl: string; isActive: boolean; mappingsCount: number; createdAt: Date };

function columns(canManage: boolean): ColumnDef<Row>[] { return [
  { accessorKey: "name", header: "Provider", cell: ({ row }) => <div><p className="font-medium">{row.original.name}</p><p className="text-xs text-muted-foreground">{row.original.apiBaseUrl}</p></div> },
  { accessorKey: "mappingsCount", header: "Mappings" },
  { accessorKey: "isActive", header: "Status", cell: ({ row }) => <GpsStatusBadge active={row.original.isActive} /> },
  { accessorKey: "createdAt", header: "Created", cell: ({ row }) => row.original.createdAt.toLocaleDateString("en-IN") },
  { id: "actions", header: "Actions", cell: ({ row }) => canManage && row.original.isActive ? <GpsProviderDeactivateButton providerId={row.original.id} /> : null }
]; }

export function GpsProviderTable({ providers, canManage = false }: { providers: Row[]; canManage?: boolean }) {
  return <DataTable columns={columns(canManage)} data={providers} searchPlaceholder="Filter GPS providers..." />;
}
