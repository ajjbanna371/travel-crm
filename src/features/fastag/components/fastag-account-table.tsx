"use client";

import { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/tables/data-table";
import { FastagStatusBadge } from "./fastag-status-badge";
import { FastagDeactivateButton, FastagSyncButton } from "./fastag-sync-button";

type Row = {
  id: string;
  vehicleName: string;
  vehicleNumber: string;
  fastagId: string;
  provider: string;
  currentBalance: string;
  lastSyncedAt: Date | null;
  isActive: boolean;
  transactionsCount: number;
};

function columns(canManage: boolean, canSync: boolean): ColumnDef<Row>[] { return [
  { accessorKey: "fastagId", header: "FASTag", cell: ({ row }) => <div><p className="font-medium">{row.original.fastagId}</p><p className="text-xs text-muted-foreground">{row.original.provider}</p></div> },
  { accessorKey: "vehicleNumber", header: "Vehicle", cell: ({ row }) => <div><p>{row.original.vehicleName}</p><p className="text-xs text-muted-foreground">{row.original.vehicleNumber}</p></div> },
  { accessorKey: "currentBalance", header: "Balance", cell: ({ row }) => `₹${Number(row.original.currentBalance).toLocaleString("en-IN")}` },
  { accessorKey: "transactionsCount", header: "Transactions" },
  { accessorKey: "lastSyncedAt", header: "Last sync", cell: ({ row }) => row.original.lastSyncedAt?.toLocaleString("en-IN") ?? "Never" },
  { accessorKey: "isActive", header: "Status", cell: ({ row }) => <FastagStatusBadge active={row.original.isActive} /> },
  { id: "actions", header: "Actions", cell: ({ row }) => <div className="flex flex-wrap gap-2">{canSync ? <FastagSyncButton accountId={row.original.id} /> : null}{canManage && row.original.isActive ? <FastagDeactivateButton accountId={row.original.id} /> : null}</div> }
]; }

export function FastagAccountTable({ accounts, canManage = false, canSync = false }: { accounts: Row[]; canManage?: boolean; canSync?: boolean }) {
  return <DataTable columns={columns(canManage, canSync)} data={accounts} searchPlaceholder="Filter FASTag accounts..." />;
}
